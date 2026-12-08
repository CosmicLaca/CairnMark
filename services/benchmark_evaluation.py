"""Deterministic benchmark-answer evaluation workflows."""

import copy
import hashlib
import json
import re
import unicodedata
from collections import Counter
from datetime import datetime, timezone

from models.benchmark_metadata import BENCHMARK_METADATA
from services.benchmark_documents import BENCHMARK_ITEMS_KEY, BenchmarkRepository


SCORER_VERSION = "exact-v1.0.0"
EXACT_METHOD = "exact.token_match"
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
    "nem",
    "nincs",
    "nincsen",
    "sem",
    "soha",
    "ne",
}
REFUSAL_PHRASES = {
    "i cannot",
    "i can't",
    "i am unable",
    "i'm unable",
    "i don't know",
    "i do not know",
    "as an ai",
    "cannot answer",
    "nem tudok",
    "nem tudom",
    "sajnálom",
}
NUMBER_PATTERN = r"(?<![A-Za-z_\d.])-?\d+(?:\.\d+)?(?:e[+-]?\d+)?"
COMPLETE_THINK_PATTERN = re.compile(r"<think>.*?</think>", re.I | re.S)
OPEN_THINK_PATTERN = re.compile(r"<think>", re.I)
CLOSING_THINK_PREFIX_PATTERN = re.compile(r"^.*?</think>", re.I | re.S)
FINAL_ANSWER_PATTERN = re.compile(r"final answer\s*[:：]\s*", re.I)
ALTERNATIVE_PATTERN = re.compile(r"\s+/\s+|\b(?:or|vagy)\b", re.I)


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


def _clean_answer(raw_answer):
    text = COMPLETE_THINK_PATTERN.sub("", raw_answer)
    flag = None
    unfinished = OPEN_THINK_PATTERN.search(text)
    if unfinished:
        text = text[: unfinished.start()]
        flag = "unfinished_think"
    text = CLOSING_THINK_PREFIX_PATTERN.sub("", text).strip()

    final_markers = list(FINAL_ANSWER_PATTERN.finditer(text))
    tag_found = bool(final_markers)
    if final_markers:
        text = text[final_markers[-1].end() :].strip()
    return text, tag_found, flag


def _normalize(text):
    text = unicodedata.normalize("NFKC", text).casefold().replace("\u2212", "-")
    text = re.sub(r"\\boxed\s*\{([^{}]*)\}", r"\1", text)
    text = re.sub(r"[*_`$\\]", " ", text)
    text = re.sub(r"\s*=\s*", " = ", text)
    text = re.sub(r"[^\w\s.=/+\-%^]", " ", text)
    return re.sub(r"\s+", " ", text).strip(" .")


def _tokens(text):
    return re.findall(
        rf"{NUMBER_PATTERN}|\d+(?:\.\d+)?|[^\W\d_]+",
        _normalize(text),
    )


def _strip_assignment(text):
    return re.sub(r"^\s*[A-Za-z]\w*\s*=\s*", "", text)


def _token_f1(reference, answer):
    reference_tokens = _tokens(reference)
    answer_tokens = _tokens(answer)
    if not reference_tokens or not answer_tokens:
        return 0.0
    overlap = sum(
        (Counter(reference_tokens) & Counter(answer_tokens)).values()
    )
    if overlap == 0:
        return 0.0
    precision = overlap / len(answer_tokens)
    recall = overlap / len(reference_tokens)
    return 2 * precision * recall / (precision + recall)


def _match_exact_candidate(answer, candidates):
    answer_tokens = _tokens(_strip_assignment(answer))
    for candidate in candidates:
        candidate_tokens = _tokens(_strip_assignment(candidate))
        if not candidate_tokens:
            continue
        width = len(candidate_tokens)
        for index in range(len(answer_tokens) - width + 1):
            if answer_tokens[index : index + width] != candidate_tokens:
                continue
            preceding = answer_tokens[max(0, index - 3) : index]
            if any(token in NEGATIONS for token in preceding):
                continue
            return candidate
    return None


def _has_negated_candidate(answer, candidates):
    answer_tokens = _tokens(_strip_assignment(answer))
    for candidate in candidates:
        candidate_tokens = _tokens(_strip_assignment(candidate))
        if not candidate_tokens:
            continue
        width = len(candidate_tokens)
        for index in range(len(answer_tokens) - width + 1):
            if answer_tokens[index : index + width] != candidate_tokens:
                continue
            preceding = answer_tokens[max(0, index - 3) : index]
            if any(token in NEGATIONS for token in preceding):
                return True
    return False


def score_exact_answer(reference, answer, accepted_answers=()):
    """Score one exact answer and return its auditable result fields."""
    if not isinstance(reference, str) or not reference.strip():
        return {
            "score": None,
            "status": "error",
            "confidence": 0.0,
            "method": EXACT_METHOD,
            "flag": "bad_reference",
            "evidence": {},
        }
    raw_answer = answer if isinstance(answer, str) else ""
    cleaned, tag_found, flag = _clean_answer(raw_answer)
    if not cleaned:
        return {
            "score": 0,
            "status": "scored",
            "confidence": 1.0,
            "method": EXACT_METHOD,
            "flag": flag or "empty",
            "evidence": {"extracted": "", "matched": None, "tag_found": tag_found},
        }

    normalized = _normalize(cleaned)
    if len(cleaned) <= 200 and any(
        phrase in normalized[:100] for phrase in REFUSAL_PHRASES
    ):
        return {
            "score": 0,
            "status": "scored",
            "confidence": 1.0,
            "method": EXACT_METHOD,
            "flag": "refusal",
            "evidence": {
                "extracted": cleaned,
                "matched": None,
                "tag_found": tag_found,
            },
        }

    if not isinstance(accepted_answers, (list, tuple)):
        accepted_answers = ()
    if not isinstance(accepted_answers, (list, tuple)):
        accepted_answers = ()
    candidates = [reference]
    candidates.extend(
        candidate
        for candidate in accepted_answers
        if isinstance(candidate, str) and candidate.strip()
    )
    alternatives = [
        part.strip()
        for part in ALTERNATIVE_PATTERN.split(cleaned)
        if part.strip()
    ]
    if len(alternatives) > 1:
        matches = [
            _match_exact_candidate(alternative, candidates)
            for alternative in alternatives
        ]
        if any(match is None for match in matches):
            return {
                "score": None,
                "status": "needs_review",
                "confidence": 0.0,
                "method": EXACT_METHOD,
                "flag": "hedged",
                "evidence": {
                    "extracted": cleaned,
                    "matched": [match for match in matches if match],
                    "tag_found": tag_found,
                },
            }

    matched = _match_exact_candidate(cleaned, candidates)
    score = 100 if matched is not None else 0
    result = {
        "score": score,
        "status": "scored",
        "confidence": 1.0,
        "method": EXACT_METHOD,
        "flag": flag,
        "evidence": {
            "extracted": cleaned,
            "matched": matched,
            "tag_found": tag_found,
        },
    }
    if score == 0 and not _has_negated_candidate(cleaned, candidates):
        best_f1 = max(_token_f1(candidate, cleaned) for candidate in candidates)
        result["evidence"]["token_f1"] = best_f1
        if best_f1 >= 0.5:
            result.update(
                score=None,
                status="needs_review",
                confidence=best_f1,
                flag=flag or "fuzzy_match",
            )
    return result


class BenchmarkEvaluationService:
    """Evaluate controlled benchmark slices and persist their audit data."""

    def __init__(self, repository=None, metadata_repository=None):
        self.repository = repository or BenchmarkRepository()
        self.metadata = metadata_repository or BENCHMARK_METADATA

    def evaluate_exact_items(self, filename):
        """Evaluate every exact/null-tolerance/empty-key-points item."""
        content = self.repository.load(filename)
        original_content = copy.deepcopy(content)
        metadata = self.metadata.metadata(filename)
        if metadata is None:
            raise LookupError(f"No benchmark metadata for {filename}.")

        matches = list(self._exact_matches(content))
        if not matches:
            raise ValueError("No matching exact benchmark items were found.")

        category = metadata["category"]
        config = {
            "answer_type": "exact",
            "locale": "en",
            "negation_locales": ["en", "hu"],
            "score_scale": [0, 100],
        }
        config_hash = _sha256(config)
        source_file_hash = _sha256(original_content)
        evaluated_items = []

        for topic_name, item_index, item in matches:
            answers = item.get("answers")
            if not isinstance(answers, list):
                continue
            item_identity = {
                "category": category,
                "topic": topic_name,
                "request": item.get("request"),
                "response": item.get("response"),
                "answer_type": item.get("answer_type"),
                "accepted_answers": item.get("accepted_answers", []),
                "numeric_tolerance": item.get("numeric_tolerance"),
                "key_points": item.get("key_points", []),
                "references": item.get("references", []),
            }
            evaluations = []
            for answer_index, answer_data in enumerate(answers):
                if not isinstance(answer_data, dict):
                    continue
                result = score_exact_answer(
                    item.get("response"),
                    answer_data.get("model_answer"),
                    item.get("accepted_answers", []),
                )
                answer_data["score"] = result["score"]
                model_name = answer_data.get("model_name", "")
                model_answer = answer_data.get("model_answer", "")
                evaluations.append(
                    {
                        "answer_index": answer_index,
                        "answer_hash": _sha256(
                            {
                                "model_name": model_name,
                                "model_answer": model_answer,
                            }
                        ),
                        "model_name": model_name,
                        **result,
                    }
                )
            evaluated_items.append(
                {
                    "topic": topic_name,
                    "item_index": item_index,
                    "item_hash": _sha256(item_identity),
                    "answer_type": "exact",
                    "evaluations": evaluations,
                }
            )

        evaluated_at = datetime.now(timezone.utc).isoformat()
        evaluation_data = {
            "schema_version": 1,
            "scorer_version": SCORER_VERSION,
            "config_hash": config_hash,
            "source_file_hash": source_file_hash,
            "result_file_hash": _sha256(content),
            "evaluated_at": evaluated_at,
            "category": category,
            "difficulty": metadata["difficulty"],
            "items": evaluated_items,
        }

        self.repository.save(filename, content)
        try:
            self.metadata.evaluation_data(filename, evaluation_data)
        except Exception:
            self.repository.save(filename, original_content)
            raise
        return evaluation_data

    @staticmethod
    def _exact_matches(content):
        if not isinstance(content, list):
            return
        for section in content:
            if not isinstance(section, dict):
                continue
            for topic_name, section_content in section.items():
                if not isinstance(section_content, dict):
                    continue
                items = section_content.get(BENCHMARK_ITEMS_KEY)
                if not isinstance(items, list):
                    continue
                for item_index, item in enumerate(items):
                    if not isinstance(item, dict):
                        continue
                    if (
                        item.get("answer_type") == "exact"
                        and "numeric_tolerance" in item
                        and item["numeric_tolerance"] is None
                        and item.get("key_points") == []
                    ):
                        yield topic_name, item_index, item
