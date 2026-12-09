"""Embedding-assisted scoring for open benchmark answers with key-point rubrics."""

from __future__ import annotations

import copy
import hashlib
import json
import re
from datetime import datetime, timezone
from pathlib import Path

import numpy as np

from models.benchmark_metadata import BENCHMARK_METADATA
from models.evaluate_benchmark_settings import EVALUATE_BENCHMARK_SETTINGS
from services.benchmark_documents import BENCHMARK_ITEMS_KEY, BenchmarkRepository
from services.benchmark_evaluation import _clean_answer, _token_f1, _tokens
from services.benchmark_evaluation_routing import EMBEDDING_OPEN, evaluation_branch
from services.local_embeddings import LocalEmbeddingError, LocalEmbeddingService


SCORER_VERSION = "embedding-key-points-v1"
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
NUMBER_PATTERN = re.compile(r"(?<![\w.])[+-]?(?:\d+(?:\.\d+)?|\.\d+)(?![\w.])")
ACRONYM_PATTERN = re.compile(r"\b[A-Z]{2,}\b")
CAPITALIZED_PATTERN = re.compile(r"\b[A-Z][a-z]+\b")

# Calibrations are deliberately model-specific. Unknown models must be calibrated
# before they can create durable benchmark scores.
MODEL_CALIBRATIONS = {
    "Qwen3-Embedding-0.6B": {
        "floor": 0.735,
        "ceil": 0.995,
        "gamma": 1.5,
        "t_low": 0.80,
        "t_high": 0.93,
        "source": "science-development-v1",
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


def _critical_tokens(texts):
    critical = set()
    for text in texts:
        if not isinstance(text, str):
            continue
        critical.update(
            match.group(0).casefold() for match in NUMBER_PATTERN.finditer(text)
        )
        critical.update(
            match.group(0).casefold() for match in ACRONYM_PATTERN.finditer(text)
        )
        for match in CAPITALIZED_PATTERN.finditer(text):
            prefix = text[: match.start()].rstrip()
            if prefix and prefix[-1] not in ".!?":
                critical.add(match.group(0).casefold())
    return critical


def _negation_parity_differs(reference_texts, answer):
    answer_negated = bool(_normalized_terms(answer) & NEGATIONS)
    reference_negated = any(
        bool(_normalized_terms(text) & NEGATIONS)
        for text in reference_texts
        if isinstance(text, str)
    )
    return answer_negated != reference_negated


def _soft_credit(similarity, calibration):
    low = calibration["t_low"]
    high = calibration["t_high"]
    if similarity <= low:
        return 0.0
    if similarity >= high:
        return 1.0
    return (similarity - low) / (high - low)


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
                    if evaluation_branch(item) == EMBEDDING_OPEN:
                        yield topic, item_index, item

    @staticmethod
    def _unscored_answers(item):
        answers = item.get("answers")
        if not isinstance(answers, list):
            return
        for answer_index, answer in enumerate(answers):
            if isinstance(answer, dict) and "score" not in answer:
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
    def _score_answer(item, answer_text, similarities, calibration):
        key_points = [
            point.strip()
            for point in item.get("key_points", [])
            if isinstance(point, str) and point.strip()
        ]
        key_point_results = []
        for key_point, row in zip(key_points, similarities):
            best_index = int(np.argmax(row))
            best_similarity = float(row[best_index])
            key_point_results.append(
                {
                    "key_point": key_point,
                    "similarity": round(best_similarity, 6),
                    "credit": round(_soft_credit(best_similarity, calibration), 6),
                    "answer_segment_index": best_index,
                }
            )
        primary = (
            sum(row["credit"] for row in key_point_results) / len(key_point_results)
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
        base = max(primary, 0.6 * token_f1)

        critical = _critical_tokens([*references, *key_points])
        answer_terms = _normalized_terms(answer_text)
        missing_critical = sorted(
            token for token in critical if token not in answer_terms
        )
        if missing_critical:
            base = min(base, 0.4)

        negation_mismatch = _negation_parity_differs(
            [*references, *key_points], answer_text
        )
        score = round(100 * base, 2)
        confidence = max(0.0, min(1.0, 1 - abs(primary - token_f1)))
        status = "scored"
        if 35 <= score <= 65 or confidence < 0.5 or negation_mismatch:
            status = "needs_review"
        return {
            "method": METHOD,
            "score": score,
            "status": status,
            "confidence": round(confidence, 6),
            "flag": "negation_mismatch" if negation_mismatch else None,
            "primary": round(primary, 6),
            "token_f1": round(token_f1, 6),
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
        """Score eligible answers and atomically persist JSON and audit data."""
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
                progress_callback({"type": "progress", "method": "embedding", **event})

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
                answer_layouts.append(
                    (
                        answer_index,
                        answer,
                        clean_answer,
                        clean_flag,
                        segment_start,
                        len(segments),
                    )
                )
            layouts.append(
                (topic, item_index, item, key_start, len(key_points), answer_layouts)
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
                    key_count,
                    answer_layouts,
                ) = layout
                item_end = max(
                    [key_start + key_count]
                    + [
                        segment_start + segment_count
                        for (
                            _answer_index,
                            _answer,
                            _clean_answer,
                            _clean_flag,
                            segment_start,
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
            "sentence_matching": True,
            "negation_language": "en",
            "nli": False,
        }
        item_results = []
        scored_count = 0
        error_count = 0
        processed_count = 0
        for item_position, layout in enumerate(layouts, 1):
            topic, item_index, item, key_start, key_count, answer_layouts = layout
            key_vectors = (
                vectors[key_start : key_start + key_count]
                if vectors is not None
                else None
            )
            evaluations = []
            for (
                answer_index,
                answer,
                clean_answer,
                clean_flag,
                segment_start,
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
                if clean_answer and vectors is None:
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
                    result = self._score_answer(
                        item, clean_answer, similarities, calibration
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
                        "missing_critical_tokens": [],
                        "key_point_results": [],
                    }
                answer["score"] = result["score"]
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
                        **result,
                    }
                )
                scored_count += 1
                processed_count += 1
                progress(
                    {
                        "stage": "scored",
                        **progress_context,
                        "score": result["score"],
                        "status": result["status"],
                    }
                )
            item_results.append(
                {
                    "topic": topic,
                    "item_index": item_index,
                    "item_hash": _sha256(self._item_identity(category, topic, item)),
                    "answer_type": "open",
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
            "error_count": error_count,
        }
        existing_data = self.metadata.evaluation_data(filename) or {}
        embedding_data = existing_data.get("embedding_evaluation")
        if not isinstance(embedding_data, dict):
            embedding_data = {"schema_version": 1, "runs": []}
        runs = embedding_data.get("runs")
        embedding_data["runs"] = [*(runs if isinstance(runs, list) else []), run]
        existing_data["embedding_evaluation"] = embedding_data

        progress({"stage": "saving", "current": processed_count, "total": total_count})
        self.repository.save(filename, content)
        try:
            self.metadata.evaluation_data(filename, existing_data)
        except Exception:
            self.repository.save(filename, original_content)
            raise

        log_filename = None
        if settings.get("create_log"):
            timestamp = datetime.now().strftime("%Y%m%d-%H%M%S")
            log_filename = (
                f"{Path(filename).stem}-embedding-evaluation-{timestamp}.json"
            )
            self.repository.save_json_log(
                log_filename, {"filename": filename, "run": run}
            )
        return {
            "filename": filename,
            "scored_count": scored_count,
            "error_count": error_count,
            "log_filename": log_filename,
            "run": run,
        }
