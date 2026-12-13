"""Embedding-assisted scoring for open benchmark answers with key-point rubrics."""

from __future__ import annotations

import copy
import hashlib
import json
import re
import unicodedata
from datetime import datetime, timezone
from pathlib import Path

import numpy as np

from models.benchmark_metadata import BENCHMARK_METADATA
from models.evaluate_benchmark_settings import EVALUATE_BENCHMARK_SETTINGS
from services.benchmark_documents import BENCHMARK_ITEMS_KEY, BenchmarkRepository
from services.benchmark_evaluation import (
    _clean_answer,
    _critical_token_cap,
    _critical_tokens,
    _token_f1,
    _tokens,
    apply_evaluation_result,
    reference_diagnostics,
    score_distribution_warning,
)
from services.benchmark_evaluation_routing import (
    EMBEDDING_OPEN,
    evaluation_branch,
    is_implementation_item,
)
from services.local_embeddings import LocalEmbeddingError, LocalEmbeddingService


SCORER_VERSION = "embedding-key-points-v1.9"
METHOD = "embedding.key_point_soft_coverage"
LEXICAL_FALLBACK_METHOD = "lexical_fallback"
NEGATIONS = {
    "not",
    "no",
    "never",
    "isn",
    "aren",
    "wasn",
    "weren",
    "don",
    "doesn",
    "didn",
    "cannot",
    "neither",
    "nor",
}
SENTENCE_SPLIT_PATTERN = re.compile(r"(?<=[.!?])\s+|[\r\n]+")
CONCEPT_STOPWORDS = frozenset(
    "a an and are as at be because been by can do does for from had has have "
    "behavior behaviors describe describes described explaining explains how if "
    "in into is it its main of on or that the their them these they this those "
    "to was were what when where which while who will with without"
    .split()
)

# Calibrations are deliberately model-specific. Unknown models must be calibrated
# before they can create durable benchmark scores.
MODEL_CALIBRATIONS = {
    "Qwen3-Embedding-0.6B": {
        "floor": 0.70,
        "ceil": 0.94,
        "gamma": 1.5,
        "t_low": 0.74,
        "t_high": 0.86,
        "coverage_semantic_low": 0.62,
        "coverage_semantic_high": 0.78,
        "coverage_concept_recall": 0.30,
        "code_coverage_semantic_low": 0.60,
        "code_coverage_semantic_high": 0.80,
        "code_t_low": 0.80,
        "code_t_high": 0.93,
        "unmatched_coverage_cap": 0.15,
        "review_score_low": 40.0,
        "review_score_high": 60.0,
        "review_confidence": 0.25,
        "negation_min_primary": 0.55,
        "negation_min_token_f1": 0.35,
        "source": "programming-science-review-v3",
    },
}


class BenchmarkEmbeddingEvaluationError(ValueError):
    """Describe an embedding evaluation configuration or scoring failure."""

    def __init__(self, message, status=400):
        super().__init__(message)
        self.status = status


def _canonical_json(value):
    return json.dumps(
        value,
        ensure_ascii=False,
        separators=(",", ":"),
        sort_keys=True,
    )


def _sha256(value):
    if not isinstance(value, str):
        value = _canonical_json(value)
    return hashlib.sha256(value.encode("utf-8")).hexdigest()


def _context_text(category, request, text):
    return f"Category: {category}\nQ: {request}\nA: {text}"


def _answer_sentences(text):
    sentences = [part.strip() for part in SENTENCE_SPLIT_PATTERN.split(text)]
    return [sentence for sentence in sentences if sentence] or [text]


def _normalized_terms(text):
    return set(_tokens(text))


def _term_variants(token):
    variants = {token}
    if len(token) > 4 and token.endswith("ies"):
        variants.add(token[:-3] + "y")
    elif (
        len(token) > 4
        and token.endswith("s")
        and not token.endswith(("is", "ss", "us"))
    ):
        variants.add(token[:-1])
    if len(token) > 5 and token.endswith("ing"):
        root = token[:-3]
        variants.update({root, root + "e"})
    if len(token) > 4 and token.endswith("ed"):
        root = token[:-2]
        variants.update({root, root + "e"})
    return variants


def _concept_recall(key_point, answer):
    concepts = [
        token
        for token in _tokens(key_point)
        if len(token) >= 3 and token not in CONCEPT_STOPWORDS
    ]
    if not concepts:
        return 1.0
    answer_variants = set().union(*(
        _term_variants(token) for token in _tokens(answer)
    ))
    matched = sum(
        bool(_term_variants(concept) & answer_variants)
        for concept in concepts
    )
    return matched / len(concepts)


def _uses_code_profile(item):
    if is_implementation_item(item):
        return True
    texts = [item.get("request", ""), item.get("response", "")]
    texts.extend(item.get("key_points", []))
    combined = "\n".join(text for text in texts if isinstance(text, str))
    lowered = combined.casefold()
    if re.search(r"#[A-Za-z_]\w*", combined):
        return True
    code_terms = (
        "implement ",
        "decorator",
        "iterator block",
        "yield return",
        "css specificity",
        "selector wins",
    )
    return any(term in lowered for term in code_terms)


def _negation_parity_differs(reference_texts, answer):
    """Detect opposite polarity only for substantially identical claims."""
    answer_clauses = _answer_sentences(str(answer or ""))
    reference_clauses = [
        clause
        for text in reference_texts
        if isinstance(text, str)
        for clause in _answer_sentences(text)
    ]
    for answer_clause in answer_clauses:
        answer_terms = _normalized_terms(answer_clause)
        answer_concepts = answer_terms - NEGATIONS - CONCEPT_STOPWORDS
        if len(answer_concepts) < 2:
            continue
        for reference_clause in reference_clauses:
            reference_terms = _normalized_terms(reference_clause)
            reference_concepts = (
                reference_terms - NEGATIONS - CONCEPT_STOPWORDS
            )
            shared = answer_concepts & reference_concepts
            denominator = min(len(answer_concepts), len(reference_concepts))
            if (
                denominator
                and len(shared) >= 2
                and len(shared) / denominator >= 0.75
                and bool(answer_terms & NEGATIONS)
                != bool(reference_terms & NEGATIONS)
            ):
                return True
    return False


def _soft_credit(similarity, calibration):
    low = calibration["t_low"]
    high = calibration["t_high"]
    if similarity <= low:
        return 0.0
    if similarity >= high:
        return 1.0
    return (similarity - low) / (high - low)


def _coverage_credit(similarity, concept_recall, calibration, code_profile):
    low_key = (
        "code_coverage_semantic_low"
        if code_profile
        else "coverage_semantic_low"
    )
    high_key = (
        "code_coverage_semantic_high"
        if code_profile
        else "coverage_semantic_high"
    )
    low = calibration[low_key]
    high = calibration[high_key]
    if similarity >= high:
        semantic_credit = 1.0
    elif similarity <= low:
        semantic_credit = 0.0
    else:
        semantic_credit = (similarity - low) / (high - low)
    if concept_recall >= 0.8:
        return 1.0
    if concept_recall >= calibration["coverage_concept_recall"]:
        return max(semantic_credit, concept_recall)
    return semantic_credit if similarity >= high else 0.0


class BenchmarkEmbeddingEvaluationService:
    """Score open key-point answers with one configured local embedder."""

    def __init__(
        self,
        *,
        repository=None,
        metadata_repository=None,
        settings_repository=None,
        embedding_service=None,
    ):
        self.repository = repository or BenchmarkRepository()
        self.metadata = metadata_repository or BENCHMARK_METADATA
        self.settings = settings_repository or EVALUATE_BENCHMARK_SETTINGS
        self.embeddings = embedding_service or LocalEmbeddingService()

    @staticmethod
    def _eligible_items(content):
        if not isinstance(content, list):
            return
        for section in content:
            if not isinstance(section, dict):
                continue
            for topic, section_content in section.items():
                if not isinstance(section_content, dict):
                    continue
                items = section_content.get(BENCHMARK_ITEMS_KEY)
                if not isinstance(items, list):
                    continue
                for item_index, item in enumerate(items):
                    answers = item.get("answers", []) if isinstance(item, dict) else []
                    if isinstance(answers, list) and any(
                        isinstance(answer, dict)
                        and "score" not in answer
                        and evaluation_branch(item, answer) == EMBEDDING_OPEN
                        for answer in answers
                    ):
                        yield topic, item_index, item

    @staticmethod
    def _unscored_answers(item):
        answers = item.get("answers")
        if not isinstance(answers, list):
            return
        for answer_index, answer in enumerate(answers):
            if (
                isinstance(answer, dict)
                and "score" not in answer
                and evaluation_branch(item, answer) == EMBEDDING_OPEN
            ):
                yield answer_index, answer

    def pending_answer_count(self, filename):
        """Return unscored answers assigned exclusively to embeddings."""
        content = self.repository.load(filename)
        return sum(
            1
            for _topic, _item_index, item in self._eligible_items(content)
            for _answer_index, _answer in self._unscored_answers(item)
        )

    def _configuration(self):
        settings = self.settings.get()
        model_name = str(settings.get("embedding_model") or "").strip()
        if not model_name:
            raise BenchmarkEmbeddingEvaluationError(
                "Select an embedding model for open key-point answers."
            )
        calibration = MODEL_CALIBRATIONS.get(model_name)
        if calibration is None:
            raise BenchmarkEmbeddingEvaluationError(
                f"Embedding model '{model_name}' has not been calibrated for evaluation."
            )
        return settings, model_name, dict(calibration)

    @staticmethod
    def _item_identity(category, topic, item):
        return {
            "category": category,
            "topic": topic,
            "request": item.get("request"),
            "response": item.get("response"),
            "answer_type": item.get("answer_type"),
            "accepted_answers": item.get("accepted_answers", []),
            "numeric_tolerance": item.get("numeric_tolerance"),
            "key_points": item.get("key_points", []),
            "references": item.get("references", []),
        }

    @staticmethod
    def _score_answer(
        item,
        answer_text,
        similarities,
        calibration,
        coverage_similarities=None,
        reference_similarities=None,
    ):
        key_points = [
            point.strip()
            for point in item.get("key_points", [])
            if isinstance(point, str) and point.strip()
        ]
        key_point_results = []
        coverage_rows = (
            coverage_similarities
            if coverage_similarities is not None
            else similarities
        )
        code_profile = _uses_code_profile(item)
        score_calibration = dict(calibration)
        if code_profile:
            score_calibration["t_low"] = calibration["code_t_low"]
            score_calibration["t_high"] = calibration["code_t_high"]
        for key_point, row, coverage_row in zip(
            key_points, similarities, coverage_rows
        ):
            best_index = int(np.argmax(row))
            best_similarity = float(row[best_index])
            coverage_index = int(np.argmax(coverage_row))
            coverage_similarity = float(coverage_row[coverage_index])
            concept_recall = _concept_recall(key_point, answer_text)
            coverage_credit = _coverage_credit(
                coverage_similarity,
                concept_recall,
                calibration,
                code_profile,
            )
            coverage_matched = coverage_credit >= 0.5
            key_point_results.append(
                {
                    "key_point": key_point,
                    "similarity": round(best_similarity, 6),
                    "credit": round(
                        _soft_credit(best_similarity, score_calibration), 6
                    ),
                    "answer_segment_index": best_index,
                    "coverage_similarity": round(coverage_similarity, 6),
                    "coverage_segment_index": coverage_index,
                    "concept_recall": round(concept_recall, 6),
                    "coverage_credit": round(coverage_credit, 6),
                    "coverage_matched": coverage_matched,
                }
            )
        primary = (
            sum(row["credit"] for row in key_point_results) / len(key_point_results)
            if key_point_results
            else 0.0
        )
        matched_key_points = sum(
            row["coverage_matched"] for row in key_point_results
        )
        coverage_ceiling = (
            sum(row["coverage_credit"] for row in key_point_results)
            / len(key_point_results)
            if key_point_results
            else 0.0
        )
        references = [item.get("response", "")]
        references.extend(item.get("accepted_answers", []))
        references.extend(item.get("references", []))
        references = [
            text for text in references if isinstance(text, str) and text.strip()
        ]
        token_f1 = max(
            (_token_f1(reference, answer_text) for reference in references), default=0.0
        )
        best_reference_similarity = (
            float(np.max(reference_similarities))
            if reference_similarities is not None
            and reference_similarities.size
            else 0.0
        )
        reference_credit = _soft_credit(
            best_reference_similarity,
            score_calibration,
        )
        base = max(primary, reference_credit, 0.6 * token_f1)
        effective_coverage_ceiling = (
            max(coverage_ceiling, reference_credit)
            if coverage_ceiling > 0 or reference_credit > 0
            else calibration["unmatched_coverage_cap"]
        )
        base = min(base, effective_coverage_ceiling)
        if key_point_results and matched_key_points == 0:
            base = 0.0 if token_f1 == 0 else min(base, 0.4)

        critical = _critical_tokens([*references, *key_points])
        answer_terms = _normalized_terms(answer_text)
        missing_critical = sorted(
            token for token in critical if token not in answer_terms
        )
        if missing_critical:
            base = min(
                base,
                _critical_token_cap(critical, missing_critical),
            )

        negation_mismatch = _negation_parity_differs(references, answer_text)
        score = round(100 * base, 2)
        if negation_mismatch:
            score = 0.0
        confidence = max(
            0.0,
            min(
                1.0,
                1 - abs(primary - token_f1),
                1 - abs(primary - coverage_ceiling),
            ),
        )
        negation_risk = (
            negation_mismatch
            and primary >= calibration["negation_min_primary"]
            and token_f1 >= calibration["negation_min_token_f1"]
        )
        status = "scored"
        if (
            calibration["review_score_low"]
            <= score
            <= calibration["review_score_high"]
            or confidence < calibration["review_confidence"]
            or negation_risk
        ):
            status = "needs_review"
        review_reasons = []
        if key_point_results and coverage_ceiling <= 0:
            review_reasons.append("unmatched_key_point_coverage")
        if score >= 60 and any(
            row["credit"] >= 0.5 and row["concept_recall"] < 0.2
            for row in key_point_results
        ):
            review_reasons.append("semantic_lexical_disagreement")
        if review_reasons:
            status = "needs_review"
        return {
            "method": METHOD,
            "score": score,
            "status": status,
            "confidence": round(confidence, 6),
            "flag": "negation_mismatch" if negation_mismatch else None,
            "negation_risk": negation_risk,
            "primary": round(primary, 6),
            "token_f1": round(token_f1, 6),
            "best_reference_similarity": round(
                best_reference_similarity, 6
            ),
            "reference_credit": round(reference_credit, 6),
            "matched_key_point_count": matched_key_points,
            "coverage_ceiling": round(coverage_ceiling, 6),
            "coverage_profile": "code" if code_profile else "prose",
            "review_reason": review_reasons[0] if review_reasons else None,
            "review_reasons": review_reasons,
            "missing_critical_tokens": missing_critical,
            "key_point_results": key_point_results,
        }

    @staticmethod
    def _lexical_fallback(item, answer_text, backend_error):
        references = [item.get("response", "")]
        references.extend(item.get("accepted_answers", []))
        references.extend(item.get("references", []))
        references = [
            text for text in references if isinstance(text, str) and text.strip()
        ]
        token_f1 = max(
            (_token_f1(reference, answer_text) for reference in references),
            default=0.0,
        )
        score = round(100 * token_f1, 2)
        status = "needs_review" if 25 <= score <= 75 else "scored"
        return {
            "method": LEXICAL_FALLBACK_METHOD,
            "score": score,
            "status": status,
            "confidence": 0.5,
            "flag": "embedding_backend_unavailable",
            "primary": round(token_f1, 6),
            "token_f1": round(token_f1, 6),
            "missing_critical_tokens": [],
            "key_point_results": [],
            "backend_error": backend_error,
        }

    def evaluate(self, filename, progress_callback=None):
        """Score eligible answers and save each completed answer atomically."""
        content = self.repository.load(filename)
        original_content = copy.deepcopy(content)
        metadata = self.metadata.metadata(filename)
        if metadata is None:
            raise BenchmarkEmbeddingEvaluationError(
                f"No benchmark metadata for {filename}."
            )
        matches = [
            (topic, item_index, item, list(self._unscored_answers(item)))
            for topic, item_index, item in self._eligible_items(content)
        ]
        matches = [match for match in matches if match[3]]
        if not matches:
            raise BenchmarkEmbeddingEvaluationError(
                "No unscored embedding evaluation answers were found."
            )

        settings, model_name, calibration = self._configuration()
        category = metadata["category"]
        total_count = sum(len(match[3]) for match in matches)

        def progress(event):
            if progress_callback is not None:
                progress_callback(
                    {
                        "type": "progress",
                        "method": "embedding",
                        "scoring_method": f"embedding {model_name}",
                        **event,
                    }
                )

        progress(
            {"stage": "prepared", "total": total_count, "item_count": len(matches)}
        )

        texts = []
        layouts = []
        for topic, item_index, item, answers in matches:
            request = str(item.get("request") or "")
            key_points = [
                point.strip()
                for point in item.get("key_points", [])
                if isinstance(point, str) and point.strip()
            ]
            key_start = len(texts)
            texts.extend(
                _context_text(category, request, point) for point in key_points
            )
            coverage_key_start = len(texts)
            texts.extend(key_points)
            references = [item.get("response", "")]
            references.extend(item.get("accepted_answers", []))
            references.extend(item.get("references", []))
            references = [
                value.strip()
                for value in references
                if isinstance(value, str) and value.strip()
            ]
            reference_start = len(texts)
            texts.extend(
                _context_text(category, request, value) for value in references
            )
            answer_layouts = []
            for answer_index, answer in answers:
                clean_answer, _tag_found, clean_flag = _clean_answer(
                    str(answer.get("model_answer") or "")
                )
                segments = (
                    _answer_sentences(clean_answer) if clean_answer else ["[empty]"]
                )
                segment_start = len(texts)
                texts.extend(
                    _context_text(category, request, segment) for segment in segments
                )
                coverage_segment_start = len(texts)
                texts.extend(segments)
                answer_layouts.append(
                    (
                        answer_index,
                        answer,
                        clean_answer,
                        clean_flag,
                        segment_start,
                        coverage_segment_start,
                        len(segments),
                    )
                )
            layouts.append(
                (
                    topic,
                    item_index,
                    item,
                    key_start,
                    coverage_key_start,
                    len(key_points),
                    reference_start,
                    len(references),
                    answer_layouts,
                )
            )

        backend_error = None
        try:
            evaluator = self.embeddings.metadata(model_name)
            vector_batches = []
            prepared_count = 0
            for item_position, layout in enumerate(layouts, 1):
                (
                    topic,
                    item_index,
                    _item,
                    key_start,
                    coverage_key_start,
                    key_count,
                    reference_start,
                    reference_count,
                    answer_layouts,
                ) = layout
                item_end = max(
                    [
                        key_start + key_count,
                        coverage_key_start + key_count,
                        reference_start + reference_count,
                    ]
                    + [
                        max(segment_start, coverage_segment_start) + segment_count
                        for (
                            _answer_index,
                            _answer,
                            _clean_answer,
                            _clean_flag,
                            segment_start,
                            coverage_segment_start,
                            segment_count,
                        ) in answer_layouts
                    ]
                )
                vector_batches.append(
                    self.embeddings.embed(texts[key_start:item_end], model_name)
                )
                for answer_position, answer_layout in enumerate(answer_layouts, 1):
                    answer_index, answer = answer_layout[:2]
                    prepared_count += 1
                    progress(
                        {
                            "stage": "preparing",
                            "current": prepared_count,
                            "total": total_count,
                            "item_position": item_position,
                            "item_count": len(layouts),
                            "processed_item_count": (
                                item_position
                                if answer_position == len(answer_layouts)
                                else item_position - 1
                            ),
                            "topic": topic,
                            "item_index": item_index,
                            "answer_index": answer_index,
                            "model_name": str(answer.get("model_name") or ""),
                        }
                    )
            vectors = np.concatenate(vector_batches, axis=0)
        except LocalEmbeddingError as error:
            vectors = None
            backend_error = str(error)
            evaluator = {
                "name": model_name,
                "model_hash": None,
                "backend": "unavailable",
                "normalize_embeddings": True,
                "error": backend_error,
            }

        config = {
            "scorer_version": SCORER_VERSION,
            "method": METHOD,
            "embedding_model": evaluator,
            "calibration": calibration,
            "context_template": "Category: {category}\\nQ: {request}\\nA: {text}",
            "coverage_embedding": "key point and answer segment without shared context",
            "sentence_matching": True,
            "negation_language": "en",
            "nli": False,
        }
        item_results = []
        scored_count = 0
        review_count = 0
        error_count = 0
        processed_count = 0
        for item_position, layout in enumerate(layouts, 1):
            (
                topic,
                item_index,
                item,
                key_start,
                coverage_key_start,
                key_count,
                reference_start,
                reference_count,
                answer_layouts,
            ) = layout
            key_vectors = (
                vectors[key_start : key_start + key_count]
                if vectors is not None
                else None
            )
            coverage_key_vectors = (
                vectors[coverage_key_start : coverage_key_start + key_count]
                if vectors is not None
                else None
            )
            reference_vectors = (
                vectors[reference_start : reference_start + reference_count]
                if vectors is not None
                else None
            )
            evaluations = []
            result_cache = {}
            for (
                answer_index,
                answer,
                clean_answer,
                clean_flag,
                segment_start,
                coverage_segment_start,
                segment_count,
            ) in answer_layouts:
                progress_context = {
                    "current": processed_count + 1,
                    "total": total_count,
                    "topic": topic,
                    "item_index": item_index,
                    "item_position": item_position,
                    "item_count": len(layouts),
                    "answer_index": answer_index,
                    "model_name": str(answer.get("model_name") or ""),
                }
                progress({"stage": "scoring", **progress_context})
                normalized_answer = re.sub(
                    r"\s+",
                    " ",
                    unicodedata.normalize("NFKC", clean_answer),
                ).strip().casefold()
                cached = result_cache.get(normalized_answer)
                cache_hit = cached is not None
                cached_from_answer_index = None
                if cached is not None:
                    result = copy.deepcopy(cached["result"])
                    cached_from_answer_index = cached["answer_index"]
                elif clean_answer and vectors is None:
                    result = self._lexical_fallback(
                        item,
                        clean_answer,
                        backend_error,
                    )
                elif clean_answer:
                    answer_vectors = vectors[
                        segment_start : segment_start + segment_count
                    ]
                    similarities = key_vectors @ answer_vectors.T
                    coverage_answer_vectors = vectors[
                        coverage_segment_start :
                        coverage_segment_start + segment_count
                    ]
                    coverage_similarities = (
                        coverage_key_vectors @ coverage_answer_vectors.T
                    )
                    reference_similarities = (
                        reference_vectors @ answer_vectors.T
                        if reference_vectors is not None
                        else None
                    )
                    result = self._score_answer(
                        item,
                        clean_answer,
                        similarities,
                        calibration,
                        coverage_similarities,
                        reference_similarities,
                    )
                    if clean_flag:
                        result["flag"] = clean_flag
                else:
                    result = {
                        "method": METHOD,
                        "score": 0,
                        "status": "scored",
                        "confidence": 1.0,
                        "flag": clean_flag or "empty",
                        "primary": 0.0,
                        "token_f1": 0.0,
                        "matched_key_point_count": 0,
                        "coverage_ceiling": 0.0,
                        "missing_critical_tokens": [],
                        "key_point_results": [],
                    }
                if cached is None:
                    result_cache[normalized_answer] = {
                        "result": copy.deepcopy(result),
                        "answer_index": answer_index,
                    }
                scoring_method = (
                    "raw_python"
                    if result["method"] == LEXICAL_FALLBACK_METHOD
                    else f"embedding {model_name}"
                )
                apply_evaluation_result(answer, result, scoring_method)
                self.repository.save(filename, content)
                evaluations.append(
                    {
                        "answer_index": answer_index,
                        "answer_hash": _sha256(
                            {
                                "model_name": answer.get("model_name", ""),
                                "model_answer": answer.get("model_answer", ""),
                            }
                        ),
                        "model_name": str(answer.get("model_name") or ""),
                        "cache_hit": cache_hit,
                        "cached_from_answer_index": cached_from_answer_index,
                        **result,
                    }
                )
                if result["status"] == "needs_review":
                    review_count += 1
                else:
                    scored_count += 1
                processed_count += 1
                progress(
                    {
                        "stage": "scored",
                        **progress_context,
                        "score": result["score"],
                        "status": result["status"],
                        "scoring_method": scoring_method,
                    }
                )
            item_results.append(
                {
                    "topic": topic,
                    "item_index": item_index,
                    "item_hash": _sha256(self._item_identity(category, topic, item)),
                    "answer_type": "open",
                    "reference_warnings": reference_diagnostics(item, topic),
                    "score_distribution_warning": score_distribution_warning(
                        evaluations
                    ),
                    "evaluations": evaluations,
                }
            )

        evaluated_at = datetime.now(timezone.utc).isoformat()
        run = {
            "scorer_version": SCORER_VERSION,
            "config_hash": _sha256(config),
            "source_file_hash": _sha256(original_content),
            "result_file_hash": _sha256(content),
            "evaluated_at": evaluated_at,
            "evaluator": evaluator,
            "calibration": calibration,
            "items": item_results,
            "scored_count": scored_count,
            "review_count": review_count,
            "error_count": error_count,
        }
        existing_data = self.metadata.evaluation_data(filename) or {}
        embedding_data = existing_data.get("embedding_evaluation")
        if not isinstance(embedding_data, dict):
            embedding_data = {"schema_version": 1, "runs": []}
        embedding_data["runs"] = [run]
        existing_data["embedding_evaluation"] = embedding_data

        progress({"stage": "saving", "current": processed_count, "total": total_count})
        self.repository.save(filename, content)
        self.metadata.evaluation_data(filename, existing_data)

        log_filename = None
        if settings.get("create_log"):
            log_stem = f"{Path(filename).stem}-embedding-evaluation"
            log_filename = f"{log_stem}.json"
            self.repository.save_current_json_log(
                log_filename,
                {"filename": filename, "run": run},
                f"{log_stem}-",
            )
        return {
            "filename": filename,
            "scored_count": scored_count,
            "review_count": review_count,
            "error_count": error_count,
            "log_filename": log_filename,
            "run": run,
        }
