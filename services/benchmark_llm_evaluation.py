"""LLM-assisted scoring for open answers without embedding rubrics."""

import copy
import difflib
import hashlib
import json
import re
import secrets
import time
import unicodedata
from datetime import datetime, timezone
from pathlib import Path

from models.benchmark_metadata import BENCHMARK_METADATA
from models.evaluate_benchmark_settings import EVALUATE_BENCHMARK_SETTINGS
from services.benchmark_documents import BENCHMARK_ITEMS_KEY, BenchmarkRepository
from services.benchmark_code_evaluation import (
    analyze_python_references,
    analyze_python_source,
    invalid_python_result,
    python_ast_context,
    requires_python_ast,
)
from services.benchmark_evaluation import (
    apply_evaluation_result,
    deterministic_scoring_method,
    reference_diagnostics,
    score_distribution_warning,
    score_open_lexical_answer,
)
from services.benchmark_evaluation_routing import (
    LLM_EXACT_TEXT,
    LLM_OPEN,
    evaluation_branch,
    is_implementation_item,
    is_long_prose_exact,
)
from services.response_guard import inspect_model_response


SCORER_VERSION = "llm-reference-v1.23"
METHOD = "llm.reference_comparison"
SEMANTIC_GRADED = "semantic_graded"
CODE_BINARY = "code_binary"
REFERENCE_INPUT_POLICY = """
`response` and `accepted_answers` are alternative valid references. Score the
independent outcomes requested by the question against the best coherent
alternative. `key_points` are audit hints, not scoring units or extra mandatory
requirements unless the question explicitly requests them. A missing optional
detail is not a reference conflict. Flag only a material contradiction among
references or required outcomes, and still return a numeric score.
""".strip()
SEMANTIC_MODE_POLICY = """
Mode `semantic_graded`: judge meaning, not wording. Return one outcome row for
each independent result or claim explicitly requested by the question, in the
requested order. Never turn explanatory key points into extra outcomes. Use
met/1, partial/0.5, not_met/0, or contradicted/0. At least one outcome row is
required. The application computes the score from these outcome credits.
""".strip()
CODE_BINARY_POLICY = """
Mode `code_binary`: judge syntax and requested functional behavior, not textual
similarity, style, or unrequested conveniences. Return one outcome row for each
independent requested behavior. At least one outcome row is required, and the
application computes the score from its credits. Key-point rows remain audit
notes only.
""".strip()
PYTHON_AST_POLICY = """
For an explicit Python `code` item, the application performs a non-executing
AST preflight. Invalid Python receives score 0 before model evaluation. For
valid Python, the user message contains trusted AST structure for the candidate
and references. Use those facts when checking syntax, names, signatures, nested
functions, calls, imports, and scope declarations. AST validity alone never
proves functional correctness and must not automatically receive score 100.
An invalid optional accepted-answer alias is not a usable code reference when a
valid primary response exists; ignore that alias rather than failing every
candidate.
""".strip()
REFERENCE_CONFLICT_POLICY = """
The separate reference audit found a material conflict in this item:
{reason}
Set `reference_conflict` to true and status `needs_review`. Score the candidate
against the coherent key points and valid alternatives. Do not set
`fatal_error` merely because the candidate disagrees with the conflicting
reference.
""".strip()
RESPONSE_CONSISTENCY_POLICY = """
Return strict JSON. Outcome rows, fatal_error, and reason must agree. The
application derives the final score from outcomes. A secondary defect is not
fatal when other requested outcomes work.
""".strip()
MANDATORY_RESPONSE_CONTRACT = """
Mandatory application output contract; this overrides every earlier JSON
example. Return exactly one JSON object with numeric `score`, `status`, numeric
`confidence`, boolean `fatal_error`, boolean `reference_conflict`, non-empty
`outcome_results`, `key_point_results`, and text `reason`.

Each outcome row is:
{"index":1,"outcome":"requested result","result":"met","credit":1.0,"evidence":"exact candidate excerpt"}
Use sequential one-based indexes and at least one outcome row. Each key-point
row uses the same fields except `outcome`; return exactly one row per supplied
key point, or an empty list. Allowed result/credit pairs are met/1.0,
partial/0.5, not_met/0.0, and contradicted/0.0. Evidence is an exact candidate
excerpt, or an empty string for not_met.
""".strip()
ITEM_CONSISTENCY_SYSTEM_PROMPT = """
Audit one item, not its candidate answers. `response` and `accepted_answers`
may be differently worded valid alternatives. Key points are audit hints, not
extra required outcomes. Set `conflict` true only for a material contradiction
among references, required outcomes, or necessary facts. Omission of an
unrequested detail is not a conflict. For code, judge syntax and behavior.

Return exactly one JSON object and no other text:
{"conflict": false, "confidence": 1.0, "reason": "Brief reason."}
""".strip()
SEMANTIC_EXACT_POLICY = """
This item was classified as a sentence-length exact answer and therefore must
be evaluated by semantic proposition equivalence. Do not require literal text
matching. A faithful paraphrase can score 100. Use 0 only for an incorrect or
materially contradictory proposition, not merely for different wording.
""".strip()
ALL_ZERO_FALLBACK_POLICY = """
This is an all-zero consistency retry. Reassess the answer by meaning because
every answer for the item received zero in the first pass. Do not preserve a
zero merely because answer_type is exact. Distinguish faithful paraphrases,
partial answers, and contradictions on the 0-100 scale.
""".strip()
UNIVERSAL_ALL_ZERO_SYSTEM_PROMPT = """
Reassess one answer because a non-LLM method scored every answer zero. Preserve
zero for an incorrect or contradictory answer; concise correct answers still
earn credit. `response` and `accepted_answers` are alternatives. Key points are
audit hints only. Return at least one requested-outcome row and one key-point
row per supplied key point. Use met/1, partial/0.5, not_met/0, or contradicted/0.
Evidence is an exact candidate excerpt, or empty for not_met. Return only the
required evaluation JSON object.
""".strip()
EMBEDDING_ADJUDICATION_SYSTEM_PROMPT = """
Adjudicate one embedding score by meaning. Detect contradictions despite shared
words. `response` and `accepted_answers` are alternatives; key points are audit
hints only. Return at least one row per independently requested outcome and one
audit row per key point. Use met/1, partial/0.5, not_met/0, or contradicted/0.
Evidence is an exact candidate excerpt, or empty for not_met. Return only the
required evaluation JSON object.
""".strip()
RESULT_CREDITS = {
    "met": 1.0,
    "partial": 0.5,
    "not_met": 0.0,
    "contradicted": 0.0,
}


class BenchmarkLlmEvaluationError(ValueError):
    """Describe an LLM evaluation configuration or response failure."""

    def __init__(self, message, status=400):
        super().__init__(message)
        self.status = status


class BenchmarkLlmResponseError(ValueError):
    """Carry failed provider attempts for one answer evaluation."""

    def __init__(
        self,
        message,
        attempts,
        error_code="evaluator_unusable_response",
    ):
        super().__init__(message)
        self.attempts = attempts
        self.error_code = error_code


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


def _json_safe(value):
    """Return a JSON-compatible snapshot of provider metadata."""
    try:
        return json.loads(json.dumps(value, ensure_ascii=False, default=str))
    except (TypeError, ValueError):
        return str(value)


def _evaluator_overlap_warnings(matches, provider, model):
    """Warn when the evaluator also produced answers in the selected work."""
    evaluator_name = f"{provider}::{model}".casefold()
    observed = {
        str(answer.get("model_name") or "").strip().casefold()
        for match in matches
        for answer in match[3]
        if isinstance(answer, dict)
    }
    return ["evaluator_is_benchmarked_model"] if evaluator_name in observed else []


class LlmEvaluationResponseParser:
    """Validate one evaluator response and recompute its rubric score."""

    EVIDENCE_FORMATTING_CHARACTERS = frozenset("`*_~'\"“”‘’")

    @classmethod
    def _normalized_evidence_text(cls, value):
        """Return searchable text plus offsets into the original value."""
        source = str(value or "")
        normalized = []
        offsets = []
        for source_index, character in enumerate(source):
            expanded = unicodedata.normalize("NFKC", character).casefold()
            for normalized_character in expanded:
                if normalized_character in cls.EVIDENCE_FORMATTING_CHARACTERS:
                    continue
                if normalized_character.isspace():
                    if normalized and normalized[-1] != " ":
                        normalized.append(" ")
                        offsets.append(source_index)
                    continue
                normalized.append(normalized_character)
                offsets.append(source_index)
        if normalized and normalized[-1] == " ":
            normalized.pop()
            offsets.pop()
        return "".join(normalized), offsets

    @staticmethod
    def _candidate_excerpts(candidate):
        excerpts = []
        seen = set()
        for match in re.finditer(r"[^\n.!?]+(?:[.!?]+|$)|[^\n]+", candidate):
            excerpt = match.group(0).strip()
            if excerpt and excerpt not in seen:
                seen.add(excerpt)
                excerpts.append(excerpt)
        return excerpts

    @classmethod
    def _evidence_excerpt(cls, candidate_text, evidence, key_point):
        """Return an exact candidate excerpt for imperfect model evidence."""
        candidate = str(candidate_text or "")
        supplied = str(evidence or "").strip()
        if not candidate:
            return "", "unavailable"
        if supplied and supplied in candidate:
            return supplied, "exact"

        unwrapped = supplied.strip("`'\"“”‘’ ")
        if unwrapped and unwrapped in candidate:
            return unwrapped, "unwrapped"

        normalized_candidate, offsets = cls._normalized_evidence_text(candidate)
        normalized_supplied, _unused = cls._normalized_evidence_text(unwrapped)
        if normalized_supplied:
            start = normalized_candidate.find(normalized_supplied)
            if start >= 0:
                end = start + len(normalized_supplied) - 1
                return candidate[offsets[start]:offsets[end] + 1], "normalized"

        excerpts = cls._candidate_excerpts(candidate)
        if not excerpts:
            return candidate, "full_candidate"

        comparison = " ".join(
            part for part in (supplied, str(key_point or "")) if part
        ).casefold()
        if not comparison:
            return excerpts[0], "candidate_excerpt"

        comparison_tokens = set(re.findall(r"\w+", comparison))

        def relevance(excerpt):
            normalized = excerpt.casefold()
            excerpt_tokens = set(re.findall(r"\w+", normalized))
            overlap = (
                len(comparison_tokens & excerpt_tokens)
                / max(1, len(comparison_tokens | excerpt_tokens))
            )
            similarity = difflib.SequenceMatcher(
                None,
                comparison,
                normalized,
                autojunk=False,
            ).ratio()
            return max(overlap, similarity)

        return max(excerpts, key=relevance), "candidate_excerpt"

    @staticmethod
    def _json_objects(text):
        candidates = []
        start = None
        depth = 0
        in_string = False
        escaped = False
        for index, character in enumerate(text):
            if depth == 0:
                if character == "{":
                    start = index
                    depth = 1
                    in_string = False
                    escaped = False
                continue
            if in_string:
                if escaped:
                    escaped = False
                elif character == "\\":
                    escaped = True
                elif character == '"':
                    in_string = False
                continue
            if character == '"':
                in_string = True
            elif character == "{":
                depth += 1
            elif character == "}" and depth:
                depth -= 1
                if depth == 0 and start is not None:
                    candidates.append(text[start:index + 1])
                    start = None
        return candidates

    @staticmethod
    def _repair_unescaped_quotes(text):
        """Escape quotes that cannot terminate their current JSON string."""
        characters = []
        in_string = False
        escaped = False
        length = len(text)
        for index, character in enumerate(text):
            if escaped:
                characters.append(character)
                escaped = False
                continue
            if character == "\\" and in_string:
                characters.append(character)
                escaped = True
                continue
            if character != '"':
                characters.append(character)
                continue
            if not in_string:
                in_string = True
                characters.append(character)
                continue
            next_index = index + 1
            while next_index < length and text[next_index].isspace():
                next_index += 1
            next_character = text[next_index] if next_index < length else ""
            if not next_character or next_character in ",}]":
                in_string = False
                characters.append(character)
            elif next_character == ":":
                in_string = False
                characters.append(character)
            else:
                characters.append('\\"')
        return "".join(characters)

    @classmethod
    def _object(cls, raw_text):
        text = str(raw_text or "").strip()
        if not text:
            raise ValueError("The evaluation model returned an empty response.")
        candidates = [text, *reversed(cls._json_objects(text))]
        for candidate in candidates:
            for parse_candidate in (
                candidate,
                cls._repair_unescaped_quotes(candidate),
            ):
                try:
                    value = json.loads(parse_candidate)
                except json.JSONDecodeError:
                    continue
                if isinstance(value, dict):
                    return value
        raise ValueError("The evaluation model did not return valid JSON.")

    @staticmethod
    def _number(value, label, minimum, maximum):
        if isinstance(value, bool) or not isinstance(value, (int, float)):
            raise ValueError(f"Evaluation {label} must be numeric.")
        value = float(value)
        if not minimum <= value <= maximum:
            raise ValueError(
                f"Evaluation {label} must be between {minimum} and {maximum}."
            )
        return value

    def parse(
        self,
        raw_text,
        key_points,
        evaluation_mode=SEMANTIC_GRADED,
        answer_text=None,
        validate_consistency=True,
    ):
        """Return a normalized result for the supplied key-point rubric."""
        payload = self._object(raw_text)
        status = payload.get("status")
        if status not in {"scored", "needs_review"}:
            raise ValueError("Evaluation status is invalid.")
        confidence = self._number(payload.get("confidence"), "confidence", 0, 1)
        fatal_error = payload.get("fatal_error")
        if not isinstance(fatal_error, bool):
            raise ValueError("Evaluation fatal_error must be boolean.")
        reference_conflict = payload.get("reference_conflict", False)
        if not isinstance(reference_conflict, bool):
            raise ValueError("Evaluation reference_conflict must be boolean.")

        rows = payload.get("key_point_results")
        if not isinstance(rows, list) or len(rows) != len(key_points):
            raise ValueError(
                "Evaluation must return one result for every key point."
            )
        normalized_rows = []
        invalid_evidence_indexes = []
        repaired_evidence_indexes = []
        candidate_text = str(answer_text or "")
        for expected_index, row in enumerate(rows, 1):
            if not isinstance(row, dict) or row.get("index") != expected_index:
                raise ValueError("Evaluation key-point indexes are invalid.")
            result = row.get("result")
            if result not in RESULT_CREDITS:
                raise ValueError("Evaluation key-point result is invalid.")
            credit = self._number(row.get("credit"), "credit", 0, 1)
            expected_credit = RESULT_CREDITS[result]
            if credit != expected_credit:
                raise ValueError(
                    "Evaluation key-point credit does not agree with its result."
                )
            evidence = row.get("evidence")
            if not isinstance(evidence, str):
                raise ValueError("Evaluation evidence must be text.")
            normalized_evidence = evidence.strip()
            evidence_repair = "exact"
            if result == "not_met":
                normalized_evidence = ""
                evidence_valid = True
                evidence_repair = "cleared_not_met"
            else:
                normalized_evidence, evidence_repair = self._evidence_excerpt(
                    candidate_text,
                    normalized_evidence,
                    key_points[expected_index - 1],
                )
                evidence_valid = (
                    bool(normalized_evidence)
                    and normalized_evidence in candidate_text
                )
                if evidence_valid and evidence_repair in {
                    "candidate_excerpt",
                    "full_candidate",
                }:
                    repaired_evidence_indexes.append(expected_index)
            if not evidence_valid:
                invalid_evidence_indexes.append(expected_index)
            normalized_rows.append(
                {
                    "index": expected_index,
                    "result": result,
                    "credit": expected_credit,
                    "evidence": normalized_evidence,
                    "evidence_valid": evidence_valid,
                    "evidence_repair": evidence_repair,
                }
            )

        outcome_rows = payload.get("outcome_results", [])
        if not isinstance(outcome_rows, list):
            raise ValueError("Evaluation outcome_results must be a list.")
        normalized_outcomes = []
        invalid_outcome_evidence_indexes = []
        repaired_outcome_evidence_indexes = []
        for expected_index, row in enumerate(outcome_rows, 1):
            if not isinstance(row, dict) or row.get("index") != expected_index:
                raise ValueError("Evaluation outcome indexes are invalid.")
            outcome = row.get("outcome")
            if not isinstance(outcome, str) or not outcome.strip():
                raise ValueError("Evaluation outcome must be non-empty text.")
            result = row.get("result")
            if result not in RESULT_CREDITS:
                raise ValueError("Evaluation outcome result is invalid.")
            credit = self._number(row.get("credit"), "outcome credit", 0, 1)
            expected_credit = RESULT_CREDITS[result]
            if credit != expected_credit:
                raise ValueError(
                    "Evaluation outcome credit does not agree with its result."
                )
            evidence = row.get("evidence")
            if not isinstance(evidence, str):
                raise ValueError("Evaluation outcome evidence must be text.")
            normalized_evidence = evidence.strip()
            evidence_repair = "exact"
            if result == "not_met":
                normalized_evidence = ""
                evidence_valid = True
                evidence_repair = "cleared_not_met"
            else:
                normalized_evidence, evidence_repair = self._evidence_excerpt(
                    candidate_text,
                    normalized_evidence,
                    outcome,
                )
                evidence_valid = (
                    bool(normalized_evidence)
                    and normalized_evidence in candidate_text
                )
                if evidence_valid and evidence_repair in {
                    "candidate_excerpt",
                    "full_candidate",
                }:
                    repaired_outcome_evidence_indexes.append(expected_index)
            if not evidence_valid:
                invalid_outcome_evidence_indexes.append(expected_index)
            normalized_outcomes.append(
                {
                    "index": expected_index,
                    "outcome": outcome.strip(),
                    "result": result,
                    "credit": expected_credit,
                    "evidence": normalized_evidence,
                    "evidence_valid": evidence_valid,
                    "evidence_repair": evidence_repair,
                }
            )

        if not normalized_outcomes:
            raise ValueError(
                "Evaluation must return at least one requested outcome."
            )

        reported_score = self._number(payload.get("score"), "score", 0, 100)
        reason = payload.get("reason")
        if not isinstance(reason, str):
            raise ValueError("Evaluation reason must be text.")
        normalized_reason = reason.strip()
        rubric_rows = normalized_outcomes
        rubric_coverage = sum(
            row["credit"] for row in rubric_rows
        ) / len(rubric_rows)
        if (
            validate_consistency
            and fatal_error
            and len(rubric_rows) >= 3
            and rubric_coverage is not None
            and rubric_coverage > 0.75
        ):
            raise ValueError(
                "Fatal evaluation contradicts its high rubric coverage."
            )
        score = 0.0 if fatal_error else 100 * rubric_coverage
        score_normalization = (
            "outcome_coverage" if reported_score != score else None
        )
        status = (
            "needs_review"
            if confidence < 0.5 or reference_conflict
            else "scored"
        )
        review_reason = None
        if status == "needs_review":
            if reference_conflict:
                review_reason = "reference_conflict"
            else:
                review_reason = "low_confidence"
        consistency_flags = []
        audit_warnings = []
        if invalid_evidence_indexes or invalid_outcome_evidence_indexes:
            audit_warnings.append("invalid_evidence_quote")
        if repaired_evidence_indexes or repaired_outcome_evidence_indexes:
            audit_warnings.append("evidence_excerpt_repaired")
        return {
            "method": METHOD,
            "evaluation_mode": evaluation_mode,
            "score": score,
            "status": status,
            "confidence": confidence,
            "fatal_error": fatal_error,
            "reference_conflict": reference_conflict,
            "key_point_results": normalized_rows,
            "outcome_results": normalized_outcomes,
            "invalid_evidence_indexes": invalid_evidence_indexes,
            "invalid_outcome_evidence_indexes": (
                invalid_outcome_evidence_indexes
            ),
            "repaired_evidence_indexes": repaired_evidence_indexes,
            "repaired_outcome_evidence_indexes": (
                repaired_outcome_evidence_indexes
            ),
            "audit_warnings": audit_warnings,
            "reason": normalized_reason,
            "reported_score": reported_score,
            "provisional_score": score if status == "needs_review" else None,
            "review_reason": review_reason,
            "score_recomputed": reported_score != score,
            "score_normalization": score_normalization,
            "consistency_flags": consistency_flags,
        }


class BenchmarkLlmEvaluationService:
    """Score eligible unscored answers through the configured evaluator model."""

    MAX_TOKENS = 4096
    MAX_ATTEMPTS = 3
    RETRY_BACKOFF_SECONDS = (0.2, 0.5)

    @staticmethod
    def _model_scoring_method(prefix, provider, model):
        return f"{prefix} {provider}::{model}"

    @classmethod
    def _code_scoring_method(cls, debug, provider, model, prefix="llm"):
        """Describe whether AST alone or AST plus a model set the score."""
        if debug.get("ast_only"):
            return "ast python"
        method = cls._model_scoring_method(prefix, provider, model)
        return f"ast + {method}" if debug.get("ast_analysis") else method

    @staticmethod
    def _attempt_audit(debug):
        """Return compact per-answer request-attempt metadata."""
        count = int(debug.get("attempt_count") or 0)
        return {
            "attempt_count": count,
            "retry_count": max(0, count - 1),
        }

    @staticmethod
    def _is_consistency_error(error):
        message = str(error)
        return any(
            marker in message
            for marker in (
                "contradicts its correctness reason",
                "contradicts its high rubric coverage",
                "inconsistent with its rubric evidence",
                "Perfect code score contradicts",
            )
        )

    @staticmethod
    def _recover_inconsistent_result(result):
        """Use returned rubric credits after repeated score inconsistency."""
        rows = result.get("outcome_results")
        if not rows:
            raise ValueError("No outcome rows are available for recovery.")
        fatal_error = bool(result.get("fatal_error"))
        recovered_score = 0.0
        if not fatal_error:
            recovered_score = 100 * sum(
                row["credit"] for row in rows
            ) / len(rows)
        result["score"] = recovered_score
        result["status"] = "needs_review"
        result["fatal_error"] = fatal_error
        result["provisional_score"] = recovered_score
        result["review_reason"] = "evaluator_inconsistent_rubric"
        result["score_recomputed"] = True
        result["score_normalization"] = "rubric_consistency_recovery"
        flags = result.setdefault("consistency_flags", [])
        if "evaluator_inconsistent_rubric" not in flags:
            flags.append("evaluator_inconsistent_rubric")
        return result

    def __init__(
        self,
        model_service,
        *,
        repository=None,
        metadata_repository=None,
        settings_repository=None,
        parser=None,
        response_inspector=inspect_model_response,
        retry_sleeper=time.sleep,
    ):
        self.model_service = model_service
        self.repository = repository or BenchmarkRepository()
        self.metadata = metadata_repository or BENCHMARK_METADATA
        self.settings = settings_repository or EVALUATE_BENCHMARK_SETTINGS
        self.parser = parser or LlmEvaluationResponseParser()
        self.response_inspector = response_inspector
        self.retry_sleeper = retry_sleeper

    def _start_runtime_log(self, filename, stage, enabled, evaluator):
        """Create an incremental request/response log when logging is enabled."""
        if not enabled:
            return None
        log_stem = f"{Path(filename).stem}-{stage}"
        log_filename = f"{log_stem}.json"
        state = {
            "schema_version": 1,
            "filename": filename,
            "stage": stage,
            "started_at": datetime.now(timezone.utc).isoformat(),
            "completed_at": None,
            "evaluator": _json_safe(evaluator),
            "events": [],
            "run": None,
            "entries": [],
        }
        self.repository.save_current_json_log(
            log_filename, state, f"{log_stem}-"
        )
        return {"filename": log_filename, "content": state}

    def _record_runtime_log(self, runtime_log, event):
        """Persist one evaluation event immediately and atomically."""
        if runtime_log is None:
            return
        runtime_log["content"]["events"].append(
            {
                "recorded_at": datetime.now(timezone.utc).isoformat(),
                **_json_safe(event),
            }
        )
        self.repository.save_json_log(
            runtime_log["filename"], runtime_log["content"]
        )

    def _finish_runtime_log(self, runtime_log, run, entries):
        """Attach the final run summary while preserving runtime events."""
        if runtime_log is None:
            return None
        content = runtime_log["content"]
        content["completed_at"] = datetime.now(timezone.utc).isoformat()
        content["run"] = _json_safe(run)
        content["entries"] = _json_safe(entries)
        self.repository.save_json_log(runtime_log["filename"], content)
        return runtime_log["filename"]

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
                    if (
                        evaluation_branch(item) in {LLM_OPEN, LLM_EXACT_TEXT}
                        or is_long_prose_exact(item)
                    ):
                        yield topic, item_index, item

    @staticmethod
    def _unscored_answers(item):
        answers = item.get("answers")
        if not isinstance(answers, list):
            return
        for answer_index, answer in enumerate(answers):
            if isinstance(answer, dict) and "score" not in answer:
                yield answer_index, answer

    @staticmethod
    def _render_user_prompt(template, context):
        rendered = template
        for name, value in context.items():
            rendered = rendered.replace("{{" + name + "}}", str(value))
        return rendered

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
    def _evaluation_mode(item):
        """Choose binary functional scoring only for implementation tasks."""
        if item.get("answer_type") == "code" or is_implementation_item(item):
            return CODE_BINARY
        return SEMANTIC_GRADED

    @staticmethod
    def _normalized_answer_identity(answer_text, evaluation_mode):
        """Normalize only presentation differences safe for the scoring mode."""
        text = unicodedata.normalize("NFKC", str(answer_text or ""))
        text = text.replace("\r\n", "\n").replace("\r", "\n")
        if evaluation_mode == SEMANTIC_GRADED:
            return re.sub(r"\s+", " ", text).strip().casefold()
        return "\n".join(line.rstrip() for line in text.strip().split("\n"))

    @classmethod
    def _answer_cache_key(cls, item_hash, answer_text, evaluation_mode, config_hash):
        return _sha256(
            {
                "item_hash": item_hash,
                "answer": cls._normalized_answer_identity(
                    answer_text, evaluation_mode
                ),
                "evaluation_mode": evaluation_mode,
                "scorer_version": SCORER_VERSION,
                "config_hash": config_hash,
            }
        )

    @staticmethod
    def _adapt_cached_evidence(result, answer_text):
        """Keep cached rubric evidence verbatim for the current occurrence."""
        candidate = str(answer_text or "").strip()
        invalid_by_field = {}
        repaired_by_field = {}
        for field, invalid_field in (
            ("key_point_results", "invalid_evidence_indexes"),
            ("outcome_results", "invalid_outcome_evidence_indexes"),
        ):
            invalid_indexes = []
            for row in result.get(field, []):
                if row.get("result") == "not_met":
                    row["evidence"] = ""
                    row["evidence_valid"] = True
                    continue
                evidence = str(row.get("evidence") or "")
                if not evidence or evidence not in str(answer_text or ""):
                    row["evidence"] = candidate
                    row["evidence_repair"] = "cached_candidate"
                row["evidence_valid"] = bool(candidate)
                if not row["evidence_valid"]:
                    invalid_indexes.append(row.get("index"))
            result[invalid_field] = invalid_indexes
            invalid_by_field[invalid_field] = invalid_indexes
            repaired_by_field[field] = [
                row.get("index")
                for row in result.get(field, [])
                if row.get("evidence_repair") == "cached_candidate"
            ]
        warnings = result.setdefault("audit_warnings", [])
        if (
            any(invalid_by_field.values())
            and "invalid_evidence_quote" not in warnings
        ):
            warnings.append("invalid_evidence_quote")
        if (
            any(repaired_by_field.values())
            and "evidence_excerpt_repaired" not in warnings
        ):
            warnings.append("evidence_excerpt_repaired")
        return result

    def _evaluator_identity(self, provider, model):
        """Return provider identity plus local model provenance when available."""
        identity_reader = getattr(self.model_service, "model_identity", None)
        if callable(identity_reader):
            identity = identity_reader(provider, model)
            if isinstance(identity, dict):
                return _json_safe(identity)
        fingerprint = _sha256({"provider": provider, "model": model})
        return {
            "provider": provider,
            "model": model,
            "model_hash": fingerprint,
            "model_hash_kind": "provider_model_identifier_sha256",
        }

    def _retry_delay(self, attempt_number):
        index = min(
            max(attempt_number - 1, 0),
            len(self.RETRY_BACKOFF_SECONDS) - 1,
        )
        self.retry_sleeper(self.RETRY_BACKOFF_SECONDS[index])

    @staticmethod
    def _parse_item_consistency(raw_text):
        payload = LlmEvaluationResponseParser._object(raw_text)
        conflict = payload.get("conflict")
        if not isinstance(conflict, bool):
            raise ValueError("Reference audit conflict must be boolean.")
        confidence = LlmEvaluationResponseParser._number(
            payload.get("confidence"), "reference audit confidence", 0, 1
        )
        reason = payload.get("reason")
        if not isinstance(reason, str) or not reason.strip():
            raise ValueError("Reference audit reason must be text.")
        return {
            "conflict": conflict,
            "confidence": confidence,
            "reason": reason.strip(),
            "status": "needs_review" if conflict else "consistent",
        }

    def _audit_item_consistency(
        self,
        *,
        provider,
        model,
        parameters,
        item,
        retry_callback=None,
        trace_callback=None,
    ):
        key_points = item.get("key_points")
        if not isinstance(key_points, list) or not key_points:
            return {
                "conflict": False,
                "confidence": 1.0,
                "reason": "No key-point reference requires a consistency audit.",
                "status": "not_applicable",
                "attempts": [],
            }
        audit_item = {
            key: copy.deepcopy(item.get(key))
            for key in ("request", "response", "accepted_answers", "key_points")
        }
        messages = [
            {"role": "system", "content": ITEM_CONSISTENCY_SYSTEM_PROMPT},
            {
                "role": "user",
                "content": _canonical_json(audit_item),
            },
        ]
        attempts = []
        for attempt_number in range(1, self.MAX_ATTEMPTS + 1):
            request_body = {
                "provider": provider,
                "model": model,
                "messages": messages,
                "temperature": parameters["temperature"],
                "top_p": parameters["top_p"],
                "top_k": parameters["top_k"],
                "max_tokens": 1024,
                "min_p": parameters["min_p"],
                "seed": parameters["seed"],
            }
            if trace_callback is not None:
                trace_callback(
                    {
                        "event": "request",
                        "operation": "reference_audit",
                        "attempt": attempt_number,
                        "request": request_body,
                    }
                )
            try:
                raw, usage = self.model_service.chat_completion_with_params(
                    provider,
                    model,
                    messages,
                    parameters["temperature"],
                    parameters["top_p"],
                    parameters["top_k"],
                    max_tokens=1024,
                    min_p=parameters["min_p"],
                    seed=parameters["seed"],
                    timeout=300,
                    extra_parameters={
                        "enable_thinking": False,
                        "cache_prompt": True,
                        "stream": False,
                    },
                )
            except Exception as error:
                if trace_callback is not None:
                    trace_callback(
                        {
                            "event": "request_error",
                            "operation": "reference_audit",
                            "attempt": attempt_number,
                            "error": str(error),
                        }
                    )
                attempts.append(
                    {"attempt": attempt_number, "error": str(error)}
                )
                if attempt_number == self.MAX_ATTEMPTS:
                    raise BenchmarkLlmResponseError(
                        str(error),
                        attempts,
                        "evaluator_request_failed",
                    ) from error
                if retry_callback is not None:
                    retry_callback(attempt_number, str(error))
                self._retry_delay(attempt_number)
                continue

            raw_text = raw if isinstance(raw, str) else str(raw or "")
            response_guard = self.response_inspector(provider, model, raw_text)
            if trace_callback is not None:
                trace_callback(
                    {
                        "event": "response",
                        "operation": "reference_audit",
                        "attempt": attempt_number,
                        "response": raw_text,
                        "usage": _json_safe(usage),
                        "response_guard": _json_safe(response_guard),
                    }
                )
            attempt = {
                "attempt": attempt_number,
                "raw_response_hash": _sha256(raw_text),
                "usage": _json_safe(usage),
            }
            attempts.append(attempt)
            if response_guard and response_guard["blocked"]:
                raise BenchmarkLlmResponseError(
                    "The reference audit response was blocked as malicious.",
                    attempts,
                    "evaluator_response_blocked",
                )
            try:
                result = self._parse_item_consistency(raw_text)
            except ValueError as error:
                attempt["error"] = str(error)
                if trace_callback is not None:
                    trace_callback(
                        {
                            "event": "validation_error",
                            "operation": "reference_audit",
                            "attempt": attempt_number,
                            "error": str(error),
                        }
                    )
                if attempt_number == self.MAX_ATTEMPTS:
                    raise BenchmarkLlmResponseError(
                        str(error),
                        attempts,
                        "evaluator_invalid_reference_audit",
                    ) from error
                if retry_callback is not None:
                    retry_callback(attempt_number, str(error))
                messages.append(
                    {
                        "role": "system",
                        "content": (
                            "The previous reference-audit response was invalid. "
                            "Return only the required JSON object."
                        ),
                    }
                )
                self._retry_delay(attempt_number)
                continue
            completed = {**result, "attempts": attempts}
            if trace_callback is not None:
                trace_callback(
                    {
                        "event": "parsed_result",
                        "operation": "reference_audit",
                        "attempt": attempt_number,
                        "result": completed,
                    }
                )
            return completed
        raise BenchmarkLlmResponseError(
            "The reference audit did not return a usable response.",
            attempts,
            "evaluator_invalid_reference_audit",
        )

    def _item_consistency(self, *, item, **audit_arguments):
        """Audit every reference set, including implementation behavior."""
        topic = audit_arguments.pop("topic", None)
        if requires_python_ast(item, topic):
            analyses = analyze_python_references(item)
            accepted_answers = item.get("accepted_answers", [])
            if not isinstance(accepted_answers, list):
                accepted_answers = []
            references = [item.get("response", ""), *accepted_answers]
            declared_indexes = {
                index
                for index, reference in enumerate(references)
                if isinstance(reference, str) and reference.strip()
            }
            invalid_references = [
                index
                for index, analysis in enumerate(analyses)
                if index in declared_indexes
                and not analysis.get("valid_syntax")
            ]
            valid_references = declared_indexes - set(invalid_references)
            if 0 in invalid_references or not valid_references:
                labels = [
                    "response" if index == 0 else f"accepted_answers[{index - 1}]"
                    for index in invalid_references
                ]
                return {
                    "conflict": True,
                    "confidence": 1.0,
                    "reason": (
                        "Python reference source is syntactically invalid: "
                        + ", ".join(labels)
                        + "."
                    ),
                    "status": "needs_review",
                    "attempts": [],
                    "deterministic": True,
                    "invalid_reference_indexes": invalid_references,
                    "reference_analyses": analyses,
                }
            if invalid_references:
                audited_item = copy.deepcopy(item)
                audited_item["accepted_answers"] = [
                    answer
                    for index, answer in enumerate(accepted_answers, 1)
                    if index not in invalid_references
                ]
                required_audit_arguments = {"provider", "model", "parameters"}
                if required_audit_arguments.issubset(audit_arguments):
                    result = self._audit_item_consistency(
                        item=audited_item,
                        **audit_arguments,
                    )
                else:
                    result = {
                        "conflict": False,
                        "confidence": 1.0,
                        "reason": "Invalid optional code aliases were ignored.",
                        "status": "warning",
                        "attempts": [],
                        "deterministic": True,
                    }
                result["ignored_invalid_reference_indexes"] = invalid_references
                result["reference_analyses"] = analyses
                return result
        return self._audit_item_consistency(item=item, **audit_arguments)

    @staticmethod
    def _apply_reference_conflict(result):
        """Attach item-level conflict metadata without obscuring AST facts."""
        result["reference_conflict"] = True
        flags = result.setdefault("consistency_flags", [])
        if "reference_material_conflict" not in flags:
            flags.append("reference_material_conflict")
        if result.get("method") == "code.ast_syntax":
            return result
        result["status"] = "needs_review"
        result["review_reason"] = "reference_conflict"
        return result

    def _configuration(self):
        settings = self.settings.get()
        model_value = str(settings.get("model") or "").strip()
        if not model_value or "::" not in model_value:
            raise BenchmarkLlmEvaluationError("Select an evaluation model.")
        provider, model = self.model_service.resolve_online_model(model_value)
        system_prompt = str(settings.get("system_prompt") or "").strip()
        user_prompt = str(settings.get("user_prompt") or "").strip()
        if not system_prompt or not user_prompt:
            raise BenchmarkLlmEvaluationError(
                "Both evaluation prompt templates are required."
            )
        parameters = {
            "temperature": settings.get("temperature"),
            "top_p": settings.get("top_p"),
            "top_k": settings.get("top_k"),
            "min_p": settings.get("min_p"),
            "seed": settings.get("seed"),
            "max_tokens": self.MAX_TOKENS,
        }
        if settings.get("randomize_seed"):
            parameters["seed"] = secrets.randbelow(4294967296)
        config = {
            "scorer_version": SCORER_VERSION,
            "method": METHOD,
            "provider": provider,
            "model": model,
            **self._evaluator_identity(provider, model),
            "system_prompt_hash": _sha256(system_prompt),
            "user_prompt_hash": _sha256(user_prompt),
            "reference_input_policy_hash": _sha256(REFERENCE_INPUT_POLICY),
            "semantic_exact_policy_hash": _sha256(SEMANTIC_EXACT_POLICY),
            "all_zero_fallback_policy_hash": _sha256(
                ALL_ZERO_FALLBACK_POLICY
            ),
            "universal_all_zero_policy_hash": _sha256(
                UNIVERSAL_ALL_ZERO_SYSTEM_PROMPT
            ),
            "embedding_adjudication_policy_hash": _sha256(
                EMBEDDING_ADJUDICATION_SYSTEM_PROMPT
            ),
            "semantic_mode_policy_hash": _sha256(SEMANTIC_MODE_POLICY),
            "code_binary_policy_hash": _sha256(CODE_BINARY_POLICY),
            "python_ast_policy_hash": _sha256(PYTHON_AST_POLICY),
            "item_consistency_policy_hash": _sha256(
                ITEM_CONSISTENCY_SYSTEM_PROMPT
            ),
            "mandatory_response_contract_hash": _sha256(
                MANDATORY_RESPONSE_CONTRACT
            ),
            "parameters": parameters,
        }
        return settings, provider, model, system_prompt, user_prompt, parameters, config

    def pending_answer_count(self, filename):
        """Return the number of unscored answers assigned to LLM evaluation."""
        content = self.repository.load(filename)
        return sum(
            1
            for _topic, _item_index, item in self._eligible_items(content)
            for _answer_index, _answer in self._unscored_answers(item)
        )

    def _evaluate_answer(
        self,
        *,
        provider,
        model,
        system_prompt,
        user_template,
        parameters,
        metadata,
        topic,
        item,
        answer,
        retry_callback=None,
        all_zero_fallback=False,
        universal_all_zero_fallback=False,
        embedding_adjudication=False,
        reference_conflict=None,
        trace_callback=None,
    ):
        benchmark_item = {
            key: copy.deepcopy(value)
            for key, value in item.items()
            if key != "answers"
        }
        evaluation_mode = self._evaluation_mode(item)
        ast_analysis = None
        if requires_python_ast(item, topic):
            ast_analysis = analyze_python_source(
                answer.get("model_answer", "")
            )
            if not ast_analysis["valid_syntax"]:
                result = invalid_python_result(ast_analysis)
                return result, {
                    "request_body": None,
                    "attempt_count": 0,
                    "attempts": [],
                    "raw_response": "",
                    "raw_response_hash": _sha256(""),
                    "usage": {},
                    "response_guard": None,
                    "ast_only": True,
                    "ast_analysis": ast_analysis,
                }
            accepted_answers = item.get("accepted_answers", [])
            if isinstance(accepted_answers, list):
                reference_analyses = analyze_python_references(item)
                benchmark_item["accepted_answers"] = [
                    accepted_answer
                    for index, accepted_answer in enumerate(accepted_answers, 1)
                    if index < len(reference_analyses)
                    and reference_analyses[index].get("valid_syntax")
                ]
        user_prompt = self._render_user_prompt(
            user_template,
            {
                "category": metadata["category"],
                "topic": topic,
                "difficulty": metadata["difficulty"],
                "request": item.get("request", ""),
                "benchmark_item": json.dumps(
                    benchmark_item,
                    indent=2,
                    ensure_ascii=False,
                ),
                "model_answer": answer.get("model_answer", ""),
                "evaluation_mode": evaluation_mode,
            },
        )
        user_prompt += "\n\n" + REFERENCE_INPUT_POLICY
        if ast_analysis is not None:
            user_prompt += (
                "\n\nTrusted application AST preflight:\n"
                + python_ast_context(benchmark_item, ast_analysis)
            )
        if reference_conflict:
            user_prompt += "\n\n" + REFERENCE_CONFLICT_POLICY.format(
                reason=str(reference_conflict.get("reason") or "unspecified")
            )
        if embedding_adjudication:
            effective_system_prompt = EMBEDDING_ADJUDICATION_SYSTEM_PROMPT
        elif universal_all_zero_fallback:
            effective_system_prompt = UNIVERSAL_ALL_ZERO_SYSTEM_PROMPT
        else:
            effective_system_prompt = system_prompt
            if is_long_prose_exact(item):
                effective_system_prompt += "\n\n" + SEMANTIC_EXACT_POLICY
            if all_zero_fallback:
                effective_system_prompt += "\n\n" + ALL_ZERO_FALLBACK_POLICY
        effective_system_prompt += "\n\n" + (
            CODE_BINARY_POLICY
            if evaluation_mode == CODE_BINARY
            else SEMANTIC_MODE_POLICY
        )
        if ast_analysis is not None:
            effective_system_prompt += "\n\n" + PYTHON_AST_POLICY
        effective_system_prompt += "\n\n" + RESPONSE_CONSISTENCY_POLICY
        effective_system_prompt += "\n\n" + MANDATORY_RESPONSE_CONTRACT
        messages = [
            {"role": "system", "content": effective_system_prompt},
            {"role": "user", "content": user_prompt},
        ]
        attempts = []
        retry_instruction = None
        for attempt_number in range(1, self.MAX_ATTEMPTS + 1):
            attempt_messages = list(messages)
            if retry_instruction:
                attempt_messages.append(
                    {"role": "system", "content": retry_instruction}
                )
            request_body = {
                "provider": provider,
                "model": model,
                "messages": attempt_messages,
                **parameters,
                "timeout": 300,
                "extra_parameters": {
                    "enable_thinking": False,
                    "cache_prompt": True,
                    "stream": False,
                },
            }
            if trace_callback is not None:
                trace_callback(
                    {
                        "event": "request",
                        "operation": "answer_evaluation",
                        "attempt": attempt_number,
                        "request": request_body,
                    }
                )
            try:
                raw, usage = self.model_service.chat_completion_with_params(
                    provider,
                    model,
                    attempt_messages,
                    parameters["temperature"],
                    parameters["top_p"],
                    parameters["top_k"],
                    max_tokens=parameters["max_tokens"],
                    min_p=parameters["min_p"],
                    seed=parameters["seed"],
                    timeout=300,
                    extra_parameters={
                        "enable_thinking": False,
                        "cache_prompt": True,
                        "stream": False,
                    },
                )
            except Exception as error:
                if trace_callback is not None:
                    trace_callback(
                        {
                            "event": "request_error",
                            "operation": "answer_evaluation",
                            "attempt": attempt_number,
                            "error": str(error),
                        }
                    )
                attempts.append(
                    {"attempt": attempt_number, "error": str(error)}
                )
                if attempt_number == self.MAX_ATTEMPTS:
                    raise BenchmarkLlmResponseError(
                        str(error), attempts, "evaluator_request_failed"
                    ) from error
                if retry_callback is not None:
                    retry_callback(attempt_number, str(error))
                self._retry_delay(attempt_number)
                continue

            raw_text = raw if isinstance(raw, str) else str(raw or "")
            response_guard = self.response_inspector(provider, model, raw_text)
            if trace_callback is not None:
                trace_callback(
                    {
                        "event": "response",
                        "operation": "answer_evaluation",
                        "attempt": attempt_number,
                        "response": raw_text,
                        "usage": _json_safe(usage),
                        "response_guard": _json_safe(response_guard),
                    }
                )
            debug = {
                "attempt": attempt_number,
                "raw_response": raw_text,
                "raw_response_hash": _sha256(raw_text),
                "usage": _json_safe(usage),
                "response_guard": response_guard,
            }
            attempts.append(debug)
            if response_guard and response_guard["blocked"]:
                raise BenchmarkLlmResponseError(
                    "The evaluation response was blocked as malicious.",
                    attempts,
                    "evaluator_response_blocked",
                )
            try:
                result = self.parser.parse(
                    raw_text,
                    item["key_points"],
                    evaluation_mode=evaluation_mode,
                    answer_text=answer.get("model_answer", ""),
                )
            except ValueError as error:
                debug["error"] = str(error)
                consistency_error = self._is_consistency_error(error)
                if trace_callback is not None:
                    trace_callback(
                        {
                            "event": (
                                "consistency_recovery"
                                if consistency_error
                                else "validation_error"
                            ),
                            "operation": "answer_evaluation",
                            "attempt": attempt_number,
                            "error": str(error),
                        }
                    )
                if consistency_error:
                    try:
                        result = self.parser.parse(
                            raw_text,
                            item["key_points"],
                            evaluation_mode=evaluation_mode,
                            answer_text=answer.get("model_answer", ""),
                            validate_consistency=False,
                        )
                        result = self._recover_inconsistent_result(result)
                    except ValueError:
                        raise BenchmarkLlmResponseError(
                            str(error), attempts, "evaluator_invalid_response"
                        ) from error
                elif attempt_number == self.MAX_ATTEMPTS:
                    raise BenchmarkLlmResponseError(
                        str(error), attempts, "evaluator_invalid_response"
                    ) from error
                else:
                    if retry_callback is not None:
                        retry_callback(attempt_number, str(error))
                    retry_instruction = (
                        "The previous evaluator response was invalid: "
                        f"{error}\n\n{MANDATORY_RESPONSE_CONTRACT}"
                    )
                    self._retry_delay(attempt_number)
                    continue
            if ast_analysis and ast_analysis.get("multiple_code_blocks"):
                result["status"] = "needs_review"
                result["confidence"] = min(
                    float(result.get("confidence") or 0.0), 0.5
                )
                result["review_reason"] = "multiple_code_blocks"
                warnings = result.setdefault("audit_warnings", [])
                if "multiple_code_blocks" not in warnings:
                    warnings.append("multiple_code_blocks")
            if trace_callback is not None:
                trace_callback(
                    {
                        "event": "parsed_result",
                        "operation": "answer_evaluation",
                        "attempt": attempt_number,
                        "result": result,
                    }
                )
            return result, {
                "request_body": {
                    "model": model,
                    "messages": attempt_messages,
                    **parameters,
                },
                "attempt_count": attempt_number,
                "attempts": attempts,
                "ast_analysis": ast_analysis,
                **debug,
            }
        raise BenchmarkLlmResponseError(
            "The evaluation model did not return a usable response.",
            attempts,
            "evaluator_unusable_response",
        )

    @staticmethod
    def _needs_all_zero_fallback(item, answers, evaluations):
        """Return whether a semantic-exact item needs a consistency retry."""
        if not is_long_prose_exact(item):
            return False
        if not answers or len(answers) != len(evaluations):
            return False
        return all(
            evaluation.get("status") != "error"
            and evaluation.get("score") == 0
            for evaluation in evaluations
        )

    @staticmethod
    def _lexical_all_zero_result(item, answer):
        result = score_open_lexical_answer(
            item.get("response"),
            answer.get("model_answer"),
            [],
            item.get("accepted_answers", []),
        )
        if result.get("flag") == "negation_mismatch":
            result["score"] = 0.0
            result["status"] = "scored"
        result["method"] = "llm.all_zero_lexical_fallback"
        return result

    @staticmethod
    def _llm_failure_result(item, answer, error_code):
        """Return a numeric lexical result when evaluator output is unusable."""
        references = [
            *item.get("accepted_answers", []),
            *item.get("references", []),
        ]
        result = score_open_lexical_answer(
            item.get("response"),
            answer.get("model_answer"),
            item.get("key_points", []),
            references,
        )
        if not isinstance(result.get("score"), (int, float)):
            result["score"] = 0.0
        result["status"] = "needs_review"
        result["confidence"] = min(
            float(result.get("confidence") or 0.0),
            0.5,
        )
        result["method"] = "llm_failure.lexical_fallback"
        result["review_reason"] = error_code
        result["llm_error_code"] = error_code
        return result

    def evaluate_all_zero_items(
        self,
        filename,
        item_keys,
        progress_callback=None,
    ):
        """Reassess explicit all-zero non-LLM items with the selected LLM."""
        return self._evaluate_selected_answers(
            filename,
            item_keys,
            progress_callback=progress_callback,
            mode="all_zero",
        )

    def evaluate_embedding_adjudications(
        self,
        filename,
        answer_keys,
        progress_callback=None,
        item_reasons=None,
    ):
        """Adjudicate only the explicitly flagged embedding answers."""
        answer_keys = set(answer_keys)
        return self._evaluate_selected_answers(
            filename,
            {(topic, item_index) for topic, item_index, _answer in answer_keys},
            progress_callback=progress_callback,
            mode="embedding_adjudication",
            answer_keys=answer_keys,
            item_reasons=item_reasons,
        )

    def _evaluate_selected_answers(
        self,
        filename,
        item_keys,
        *,
        progress_callback=None,
        mode,
        answer_keys=None,
        item_reasons=None,
    ):
        """Run one auditable LLM reassessment mode over explicit answers."""
        targets = set(item_keys)
        if not targets:
            return None
        answer_keys = set(answer_keys or ())
        item_reasons = item_reasons or {}
        is_recovery = mode == "all_zero"
        method_name = (
            "llm.all_zero_reassessment"
            if is_recovery
            else "llm.embedding_adjudication"
        )
        progress_method = (
            "llm_all_zero_reassessment"
            if is_recovery
            else "llm_embedding_adjudication"
        )
        stage_prefix = "all_zero" if is_recovery else "embedding_adjudication"
        storage_key = (
            "all_zero_reassessment"
            if is_recovery
            else "embedding_adjudication"
        )
        content = self.repository.load(filename)
        original_content = copy.deepcopy(content)
        metadata = self.metadata.metadata(filename)
        if metadata is None:
            raise BenchmarkLlmEvaluationError(
                f"No benchmark metadata for {filename}."
            )
        matches = []
        for section in content:
            if not isinstance(section, dict):
                continue
            for topic, node in section.items():
                if not isinstance(node, dict):
                    continue
                for item_index, item in enumerate(
                    node.get(BENCHMARK_ITEMS_KEY, [])
                ):
                    if (topic, item_index) not in targets:
                        continue
                    answers = item.get("answers")
                    if not isinstance(answers, list):
                        continue
                    all_answer_rows = [
                        (answer_index, answer)
                        for answer_index, answer in enumerate(answers)
                        if isinstance(answer, dict)
                    ]
                    answer_rows = [
                        (answer_index, answer)
                        for answer_index, answer in all_answer_rows
                        if not answer_keys
                        or (topic, item_index, answer_index) in answer_keys
                    ]
                    eligible = bool(answer_rows)
                    if is_recovery:
                        eligible = eligible and all(
                            answer.get("score") == 0
                            for _answer_index, answer in all_answer_rows
                        )
                    if eligible:
                        matches.append(
                            (topic, item_index, item, answer_rows)
                        )
        if not matches:
            return None

        (
            settings,
            provider,
            model,
            system_prompt,
            user_template,
            parameters,
            config,
        ) = self._configuration()
        total_count = sum(len(match[3]) for match in matches)
        processed_count = 0
        replaced_count = 0
        review_count = 0
        error_count = 0
        item_results = []
        log_entries = []
        evaluator_scoring_method = self._model_scoring_method(
            "zero recovery" if is_recovery else "llm",
            provider,
            model,
        )
        config_hash = _sha256(config)
        runtime_log = self._start_runtime_log(
            filename,
            stage_prefix,
            settings.get("create_log"),
            self._evaluator_identity(provider, model),
        )

        def progress(event):
            if progress_callback is not None:
                progress_callback(
                    {
                        "type": "progress",
                        "method": progress_method,
                        "scoring_method": evaluator_scoring_method,
                        **event,
                    }
                )

        for item_position, (topic, item_index, item, answers) in enumerate(
            matches, 1
        ):
            evaluations = []
            item_hash = _sha256(
                self._item_identity(metadata["category"], topic, item)
            )
            evaluation_mode = self._evaluation_mode(item)
            answer_cache = {}
            original_states = {
                answer_index: {
                    "score": copy.deepcopy(answer.get("score")),
                    "scoring_method": copy.deepcopy(
                        answer.get("scoring_method")
                    ),
                    "has_score": "score" in answer,
                    "has_scoring_method": "scoring_method" in answer,
                    "evaluation_status": copy.deepcopy(
                        answer.get("evaluation_status")
                    ),
                    "has_evaluation_status": "evaluation_status" in answer,
                    "provisional_score": copy.deepcopy(
                        answer.get("provisional_score")
                    ),
                    "has_provisional_score": "provisional_score" in answer,
                    "review_reason": copy.deepcopy(answer.get("review_reason")),
                    "has_review_reason": "review_reason" in answer,
                }
                for answer_index, answer in answers
            }
            promotion_reasons = list(
                item_reasons.get((topic, item_index), [])
            )

            def item_trace(event, trace_topic=topic, trace_index=item_index):
                self._record_runtime_log(
                    runtime_log,
                    {
                        "topic": trace_topic,
                        "item_index": trace_index,
                        **event,
                    },
                )

            try:
                item_consistency = self._item_consistency(
                    provider=provider,
                    model=model,
                    parameters=parameters,
                    topic=topic,
                    item=item,
                    trace_callback=item_trace,
                )
            except BenchmarkLlmResponseError as error:
                item_consistency = {
                    "conflict": False,
                    "status": "error",
                    "error": str(error),
                    "error_code": error.error_code,
                    "attempts": _json_safe(error.attempts),
                }
            for answer_index, answer in answers:
                context = {
                    "current": processed_count + 1,
                    "total": total_count,
                    "topic": topic,
                    "item_index": item_index,
                    "item_position": item_position,
                    "item_count": len(matches),
                    "answer_index": answer_index,
                    "model_name": str(answer.get("model_name") or ""),
                }
                progress({"stage": stage_prefix, **context})

                def answer_trace(event, trace_context=context):
                    self._record_runtime_log(
                        runtime_log,
                        {
                            "topic": trace_context["topic"],
                            "item_index": trace_context["item_index"],
                            "answer_index": trace_context["answer_index"],
                            "model_name": trace_context["model_name"],
                            **event,
                        },
                    )

                def retry_progress(attempt, error, retry_context=context):
                    progress(
                        {
                            "stage": f"{stage_prefix}_retry",
                            **retry_context,
                            "attempt": attempt,
                            "max_attempts": self.MAX_ATTEMPTS,
                            "error": error,
                        }
                    )

                evaluation = {
                    "answer_index": answer_index,
                    "answer_hash": _sha256(
                        {
                            "model_name": answer.get("model_name", ""),
                            "model_answer": answer.get("model_answer", ""),
                        }
                    ),
                    "model_name": str(answer.get("model_name") or ""),
                    "original_score": answer.get("score"),
                    "fallback_from": answer.get("scoring_method"),
                    "fallback_reason": promotion_reasons,
                }
                cache_key = self._answer_cache_key(
                    item_hash,
                    answer.get("model_answer", ""),
                    evaluation_mode,
                    config_hash,
                )
                try:
                    cached = answer_cache.get(cache_key)
                    if cached is not None:
                        result = copy.deepcopy(cached["result"])
                        result = self._adapt_cached_evidence(
                            result, answer.get("model_answer", "")
                        )
                        debug = copy.deepcopy(cached["debug"])
                        debug["cache_hit"] = True
                        debug["source_attempt_count"] = debug.get(
                            "attempt_count", 0
                        )
                        debug["attempt_count"] = 0
                        debug["attempts"] = []
                        debug["cache_key"] = cache_key
                        debug["cached_from_answer_index"] = cached[
                            "answer_index"
                        ]
                    else:
                        result, debug = self._evaluate_answer(
                            provider=provider,
                            model=model,
                            system_prompt=system_prompt,
                            user_template=user_template,
                            parameters=parameters,
                            metadata=metadata,
                            topic=topic,
                            item=item,
                            answer=answer,
                            retry_callback=retry_progress,
                            universal_all_zero_fallback=is_recovery,
                            embedding_adjudication=not is_recovery,
                            reference_conflict=(
                                item_consistency
                                if item_consistency.get("conflict")
                                else None
                            ),
                            trace_callback=answer_trace,
                        )
                        debug["cache_hit"] = False
                        debug["cache_key"] = cache_key
                        answer_cache[cache_key] = {
                            "result": copy.deepcopy(result),
                            "debug": copy.deepcopy(debug),
                            "answer_index": answer_index,
                        }
                    if item_consistency.get("conflict"):
                        self._apply_reference_conflict(result)
                except InterruptedError:
                    raise
                except Exception as error:
                    error_count += 1
                    error_code = getattr(
                        error, "error_code", "evaluation_internal_error"
                    )
                    evaluation.update(
                        {
                            "method": method_name,
                            "score": answer.get("score"),
                            "status": "error",
                            "error_code": error_code,
                            "error": str(error),
                            "replaced": False,
                        }
                    )
                    progress(
                        {
                            "stage": f"{stage_prefix}_failed",
                            **context,
                            "error": str(error),
                        }
                    )
                else:
                    replacement = (
                        result.get("score") is not None
                        and result["score"] > 0
                        if is_recovery
                        else True
                    )
                    if replacement:
                        scoring_method = self._code_scoring_method(
                            debug,
                            provider,
                            model,
                            "zero recovery" if is_recovery else "llm",
                        )
                        apply_evaluation_result(
                            answer,
                            result,
                            scoring_method,
                            review_reason=result.get("review_reason"),
                        )
                        self.repository.save(filename, content)
                        replaced_count += 1
                        if result["status"] == "needs_review":
                            review_count += 1
                    evaluation.update(
                        {
                            **result,
                            "method": method_name,
                            "replaced": replacement,
                            "raw_response_hash": debug[
                                "raw_response_hash"
                            ],
                            "usage": _json_safe(debug["usage"]),
                            **self._attempt_audit(debug),
                            "cache_hit": debug.get("cache_hit", False),
                            "cache_key": debug.get("cache_key"),
                            "cached_from_answer_index": debug.get(
                                "cached_from_answer_index"
                            ),
                        }
                    )
                    log_entries.append(
                        {
                            "topic": topic,
                            "item_index": item_index,
                            "answer_index": answer_index,
                            **debug,
                            "parsed_result": result,
                            "replaced": replacement,
                        }
                    )
                    progress(
                        {
                            "stage": f"{stage_prefix}_scored",
                            **context,
                            "score": answer.get("score"),
                            "status": result["status"],
                        }
                    )
                evaluations.append(evaluation)
                processed_count += 1
            promotion_applied = True
            if not is_recovery and any(
                row.get("status") == "error" for row in evaluations
            ):
                promotion_applied = False
                rolled_back = sum(
                    bool(row.get("replaced")) for row in evaluations
                )
                rolled_back_reviews = sum(
                    bool(row.get("replaced"))
                    and row.get("status") == "needs_review"
                    for row in evaluations
                )
                replaced_count -= rolled_back
                review_count -= rolled_back_reviews
                for answer_index, answer in answers:
                    state = original_states[answer_index]
                    if state["has_score"]:
                        answer["score"] = state["score"]
                    else:
                        answer.pop("score", None)
                    if state["has_scoring_method"]:
                        answer["scoring_method"] = state["scoring_method"]
                    else:
                        answer.pop("scoring_method", None)
                    for field in (
                        "evaluation_status",
                        "provisional_score",
                        "review_reason",
                    ):
                        if state[f"has_{field}"]:
                            answer[field] = state[field]
                        else:
                            answer.pop(field, None)
                for evaluation in evaluations:
                    if evaluation.get("replaced"):
                        evaluation["replaced"] = False
                        evaluation["promotion_rolled_back"] = True
                self.repository.save(filename, content)
            item_results.append(
                {
                    "topic": topic,
                    "item_index": item_index,
                    "item_hash": item_hash,
                    "source_branch": (
                        evaluation_branch(item, answers[0][1])
                        if answers
                        else evaluation_branch(item)
                    ),
                    "item_consistency": item_consistency,
                    "reference_warnings": reference_diagnostics(item, topic),
                    "score_distribution_warning": score_distribution_warning(
                        evaluations
                    ),
                    "method_promotion": {
                        "fallback_from": sorted(
                            {
                                str(state["scoring_method"] or "")
                                for state in original_states.values()
                            }
                        ),
                        "fallback_reason": promotion_reasons,
                        "applied": promotion_applied,
                        "rollback_reason": (
                            None
                            if promotion_applied
                            else "item_adjudication_incomplete"
                        ),
                    },
                    "evaluations": evaluations,
                }
            )

        evaluated_at = datetime.now(timezone.utc).isoformat()
        run = {
            "scorer_version": SCORER_VERSION,
            "method": method_name,
            "config_hash": config_hash,
            "source_file_hash": _sha256(original_content),
            "result_file_hash": _sha256(content),
            "evaluated_at": evaluated_at,
            "evaluator": self._evaluator_identity(provider, model),
            "warnings": _evaluator_overlap_warnings(matches, provider, model),
            "policy_hash": config[
                "universal_all_zero_policy_hash"
                if is_recovery
                else "embedding_adjudication_policy_hash"
            ],
            "items": item_results,
            "evaluated_count": processed_count,
            "replaced_count": replaced_count,
            "review_count": review_count,
            "error_count": error_count,
        }
        existing_data = self.metadata.evaluation_data(filename) or {}
        fallback_data = existing_data.get(storage_key)
        if not isinstance(fallback_data, dict):
            fallback_data = {"schema_version": 1, "runs": []}
        fallback_data["runs"] = [run]
        existing_data[storage_key] = fallback_data

        self.repository.save(filename, content)
        self.metadata.evaluation_data(filename, existing_data)

        log_filename = self._finish_runtime_log(runtime_log, run, log_entries)
        return {
            "filename": filename,
            "evaluated_count": processed_count,
            "replaced_count": replaced_count,
            "review_count": review_count,
            "error_count": error_count,
            "log_filename": log_filename,
            "run": run,
        }

    def evaluate(self, filename, progress_callback=None):
        """Evaluate eligible answers and save each completed score atomically."""
        content = self.repository.load(filename)
        original_content = copy.deepcopy(content)
        metadata = self.metadata.metadata(filename)
        if metadata is None:
            raise BenchmarkLlmEvaluationError(
                f"No benchmark metadata for {filename}."
            )
        matches = [
            (topic, item_index, item, list(self._unscored_answers(item)))
            for topic, item_index, item in self._eligible_items(content)
        ]
        matches = [match for match in matches if match[3]]
        if not matches:
            raise BenchmarkLlmEvaluationError(
                "No unscored LLM evaluation answers were found."
            )
        total_count = sum(len(match[3]) for match in matches)
        evaluator_scoring_method = None

        def progress(event):
            if progress_callback is not None:
                payload = {"type": "progress"}
                if evaluator_scoring_method:
                    payload["scoring_method"] = evaluator_scoring_method
                progress_callback({**payload, **event})

        progress(
            {
                "stage": "prepared",
                "total": total_count,
                "item_count": len(matches),
            }
        )

        (
            settings,
            provider,
            model,
            system_prompt,
            user_template,
            parameters,
            config,
        ) = self._configuration()
        evaluator_scoring_method = self._model_scoring_method(
            "llm", provider, model
        )
        recovery_scoring_method = self._model_scoring_method(
            "zero recovery", provider, model
        )
        config_hash = _sha256(config)
        source_file_hash = _sha256(original_content)
        item_results = []
        log_entries = []
        scored_count = 0
        review_count = 0
        error_count = 0
        recovered_count = 0
        runtime_log = self._start_runtime_log(
            filename,
            "evaluation",
            settings.get("create_log"),
            self._evaluator_identity(provider, model),
        )

        processed_count = 0
        for item_position, (topic, item_index, item, answers) in enumerate(
            matches, 1
        ):
            evaluations = []
            item_identity = self._item_identity(metadata["category"], topic, item)
            item_hash = _sha256(item_identity)
            evaluation_mode = self._evaluation_mode(item)
            answer_cache = {}

            def item_trace(event, trace_topic=topic, trace_index=item_index):
                self._record_runtime_log(
                    runtime_log,
                    {
                        "topic": trace_topic,
                        "item_index": trace_index,
                        **event,
                    },
                )

            try:
                item_consistency = self._item_consistency(
                    provider=provider,
                    model=model,
                    parameters=parameters,
                    topic=topic,
                    item=item,
                    trace_callback=item_trace,
                )
            except BenchmarkLlmResponseError as error:
                item_consistency = {
                    "conflict": False,
                    "status": "error",
                    "error": str(error),
                    "error_code": error.error_code,
                    "attempts": _json_safe(error.attempts),
                }
            for answer_index, answer in answers:
                model_name = str(answer.get("model_name") or "")
                model_answer = str(answer.get("model_answer") or "")
                current_count = processed_count + 1
                progress_context = {
                    "current": current_count,
                    "total": total_count,
                    "topic": topic,
                    "item_index": item_index,
                    "item_position": item_position,
                    "item_count": len(matches),
                    "answer_index": answer_index,
                    "model_name": model_name,
                }
                active_scoring_method = evaluator_scoring_method
                if requires_python_ast(item, topic):
                    active_scoring_method = (
                        f"ast + {evaluator_scoring_method}"
                    )
                progress(
                    {
                        "stage": "scoring",
                        "scoring_method": active_scoring_method,
                        **progress_context,
                    }
                )

                def answer_trace(event, context=progress_context):
                    self._record_runtime_log(
                        runtime_log,
                        {
                            "topic": context["topic"],
                            "item_index": context["item_index"],
                            "answer_index": context["answer_index"],
                            "model_name": context["model_name"],
                            **event,
                        },
                    )

                def retry_progress(attempt, error, context=progress_context):
                    if progress_callback is not None:
                        progress_callback(
                            {
                                "type": "retry",
                                **context,
                                "attempt": attempt,
                                "max_attempts": self.MAX_ATTEMPTS,
                                "error": error,
                                "scoring_method": evaluator_scoring_method,
                            }
                        )

                evaluation = {
                    "answer_index": answer_index,
                    "answer_hash": _sha256(
                        {"model_name": model_name, "model_answer": model_answer}
                    ),
                    "model_name": model_name,
                }
                cache_key = self._answer_cache_key(
                    item_hash,
                    model_answer,
                    evaluation_mode,
                    config_hash,
                )
                try:
                    cached = answer_cache.get(cache_key)
                    if cached is not None:
                        result = copy.deepcopy(cached["result"])
                        result = self._adapt_cached_evidence(
                            result, model_answer
                        )
                        debug = copy.deepcopy(cached["debug"])
                        debug["cache_hit"] = True
                        debug["source_attempt_count"] = debug.get(
                            "attempt_count", 0
                        )
                        debug["attempt_count"] = 0
                        debug["attempts"] = []
                        debug["cache_key"] = cache_key
                        debug["cached_from_answer_index"] = cached[
                            "answer_index"
                        ]
                    else:
                        result, debug = self._evaluate_answer(
                            provider=provider,
                            model=model,
                            system_prompt=system_prompt,
                            user_template=user_template,
                            parameters=parameters,
                            metadata=metadata,
                            topic=topic,
                            item=item,
                            answer=answer,
                            retry_callback=retry_progress,
                            reference_conflict=(
                                item_consistency
                                if item_consistency.get("conflict")
                                else None
                            ),
                            trace_callback=answer_trace,
                        )
                        debug["cache_hit"] = False
                        debug["cache_key"] = cache_key
                        answer_cache[cache_key] = {
                            "result": copy.deepcopy(result),
                            "debug": copy.deepcopy(debug),
                            "answer_index": answer_index,
                        }
                    if item_consistency.get("conflict"):
                        self._apply_reference_conflict(result)
                except BenchmarkLlmResponseError as error:
                    recovered_count += 1
                    result = self._llm_failure_result(
                        item,
                        answer,
                        error.error_code,
                    )
                    apply_evaluation_result(
                        answer,
                        result,
                        deterministic_scoring_method("lexical_fallback"),
                        review_reason=error.error_code,
                    )
                    self.repository.save(filename, content)
                    review_count += 1
                    evaluation.update(
                        {
                            **result,
                            "error_code": error.error_code,
                            "error": str(error),
                            "attempts": _json_safe(error.attempts),
                            "attempt_count": len(error.attempts),
                            "retry_count": max(0, len(error.attempts) - 1),
                            "recovered": True,
                        }
                    )
                    log_entries.append(
                        {
                            "topic": topic,
                            "item_index": item_index,
                            "answer_index": answer_index,
                            "error": str(error),
                            "error_code": error.error_code,
                            "attempts": _json_safe(error.attempts),
                            "fallback_result": copy.deepcopy(result),
                        }
                    )
                    progress(
                        {
                            "stage": "scored",
                            **progress_context,
                            "score": answer.get("score"),
                            "status": "needs_review",
                            "error": str(error),
                            "scoring_method": answer.get("scoring_method"),
                        }
                    )
                except Exception as error:
                    error_count += 1
                    evaluation.update(
                        {
                            "method": METHOD,
                            "status": "error",
                            "score": None,
                            "error_code": "evaluation_internal_error",
                            "error": str(error),
                        }
                    )
                    progress(
                        {
                            "stage": "failed",
                            **progress_context,
                            "error": str(error),
                        }
                    )
                else:
                    scoring_method = self._code_scoring_method(
                        debug, provider, model
                    )
                    apply_evaluation_result(
                        answer,
                        result,
                        scoring_method,
                        review_reason=result.get("review_reason"),
                    )
                    self.repository.save(filename, content)
                    evaluation.update(
                        {
                            **result,
                            "raw_response_hash": debug["raw_response_hash"],
                            "usage": _json_safe(debug["usage"]),
                            **self._attempt_audit(debug),
                            "cache_hit": debug.get("cache_hit", False),
                            "cache_key": debug.get("cache_key"),
                            "cached_from_answer_index": debug.get(
                                "cached_from_answer_index"
                            ),
                        }
                    )
                    if result["status"] == "needs_review":
                        review_count += 1
                    else:
                        scored_count += 1
                    log_entries.append(
                        {
                            "topic": topic,
                            "item_index": item_index,
                            "answer_index": answer_index,
                            **debug,
                            "parsed_result": result,
                        }
                    )
                    progress(
                        {
                            "stage": "scored",
                            **progress_context,
                            "score": result["score"],
                            "provisional_score": result.get(
                                "provisional_score", result.get("score")
                            ),
                            "status": result["status"],
                            "scoring_method": answer.get(
                                "scoring_method", evaluator_scoring_method
                            ),
                        }
                    )
                evaluations.append(evaluation)
                processed_count += 1

            if self._needs_all_zero_fallback(item, answers, evaluations):
                fallback_cache = {}
                for (answer_index, answer), evaluation in zip(
                    answers, evaluations
                ):
                    fallback_context = {
                        "current": processed_count,
                        "total": total_count,
                        "topic": topic,
                        "item_index": item_index,
                        "item_position": item_position,
                        "item_count": len(matches),
                        "answer_index": answer_index,
                        "model_name": str(answer.get("model_name") or ""),
                    }
                    progress(
                        {
                            "stage": "fallback_scoring",
                            "scoring_method": recovery_scoring_method,
                            **fallback_context,
                        }
                    )

                    def fallback_retry_progress(
                        attempt, error, context=fallback_context
                    ):
                        progress(
                            {
                                "stage": "fallback_retry",
                                **context,
                                "attempt": attempt,
                                "max_attempts": self.MAX_ATTEMPTS,
                                "error": error,
                                "scoring_method": recovery_scoring_method,
                            }
                        )

                    try:
                        cache_key = self._answer_cache_key(
                            item_hash,
                            answer.get("model_answer", ""),
                            evaluation_mode,
                            config_hash,
                        )
                        cached = fallback_cache.get(cache_key)
                        if cached is not None:
                            fallback_result = copy.deepcopy(cached["result"])
                            fallback_result = self._adapt_cached_evidence(
                                fallback_result,
                                answer.get("model_answer", ""),
                            )
                            fallback_debug = copy.deepcopy(cached["debug"])
                            fallback_debug["cache_hit"] = True
                            fallback_debug["cache_key"] = cache_key
                            fallback_debug["cached_from_answer_index"] = cached[
                                "answer_index"
                            ]
                        else:
                            fallback_result, fallback_debug = (
                                self._evaluate_answer(
                                    provider=provider,
                                    model=model,
                                    system_prompt=system_prompt,
                                    user_template=user_template,
                                    parameters=parameters,
                                    metadata=metadata,
                                    topic=topic,
                                    item=item,
                                    answer=answer,
                                    retry_callback=fallback_retry_progress,
                                    all_zero_fallback=True,
                                    reference_conflict=(
                                        item_consistency
                                        if item_consistency.get("conflict")
                                        else None
                                    ),
                                    trace_callback=answer_trace,
                                )
                            )
                            fallback_debug["cache_hit"] = False
                            fallback_debug["cache_key"] = cache_key
                            fallback_cache[cache_key] = {
                                "result": copy.deepcopy(fallback_result),
                                "debug": copy.deepcopy(fallback_debug),
                                "answer_index": answer_index,
                            }
                    except InterruptedError:
                        raise
                    except Exception as error:
                        evaluation["all_zero_fallback"] = {
                            "triggered": True,
                            "error": str(error),
                        }
                        progress(
                            {
                                "stage": "fallback_failed",
                                **fallback_context,
                                "error": str(error),
                                "scoring_method": recovery_scoring_method,
                            }
                        )
                        continue

                    initial_result = {
                        key: copy.deepcopy(evaluation.get(key))
                        for key in (
                            "method",
                            "score",
                            "status",
                            "confidence",
                            "fatal_error",
                            "reason",
                        )
                    }
                    evaluation["all_zero_fallback"] = {
                        "triggered": True,
                        "initial_result": initial_result,
                        "llm_retry_result": copy.deepcopy(fallback_result),
                    }
                    if (
                        fallback_result.get("score") is not None
                        and fallback_result["score"] > evaluation["score"]
                    ):
                        fallback_method = self._model_scoring_method(
                            "zero recovery", provider, model
                        )
                        apply_evaluation_result(
                            answer,
                            fallback_result,
                            fallback_method,
                        )
                        self.repository.save(filename, content)
                        evaluation.update(
                            {
                                **fallback_result,
                                "raw_response_hash": fallback_debug[
                                    "raw_response_hash"
                                ],
                                "usage": _json_safe(
                                    fallback_debug["usage"]
                                ),
                                **self._attempt_audit(fallback_debug),
                            }
                        )
                    log_entries.append(
                        {
                            "topic": topic,
                            "item_index": item_index,
                            "answer_index": answer_index,
                            "all_zero_fallback": True,
                            **fallback_debug,
                            "parsed_result": fallback_result,
                        }
                    )
                    progress(
                        {
                            "stage": "fallback_scored",
                            **fallback_context,
                            "score": evaluation["score"],
                            "status": evaluation["status"],
                            "scoring_method": answer.get(
                                "scoring_method", recovery_scoring_method
                            ),
                        }
                    )

                if all(
                    evaluation.get("score") == 0
                    for evaluation in evaluations
                ):
                    for (_answer_index, answer), evaluation in zip(
                        answers, evaluations
                    ):
                        lexical_result = self._lexical_all_zero_result(
                            item, answer
                        )
                        fallback_audit = evaluation.setdefault(
                            "all_zero_fallback", {"triggered": True}
                        )
                        fallback_audit["lexical_result"] = copy.deepcopy(
                            lexical_result
                        )
                        if lexical_result.get("score", 0) > 0:
                            apply_evaluation_result(
                                answer,
                                lexical_result,
                                self._model_scoring_method(
                                    "zero recovery", provider, model
                                ),
                            )
                            self.repository.save(filename, content)
                            evaluation.update(lexical_result)
            if item_consistency.get("conflict"):
                for evaluation in evaluations:
                    if evaluation.get("status") == "error":
                        continue
                    self._apply_reference_conflict(evaluation)
            item_results.append(
                {
                    "topic": topic,
                    "item_index": item_index,
                    "item_hash": item_hash,
                    "answer_type": item.get("answer_type"),
                    "item_consistency": item_consistency,
                    "reference_warnings": reference_diagnostics(item, topic),
                    "score_distribution_warning": score_distribution_warning(
                        evaluations
                    ),
                    "evaluations": evaluations,
                }
            )

        evaluated_at = datetime.now(timezone.utc).isoformat()
        existing_data = self.metadata.evaluation_data(filename) or {}
        run = {
            "scorer_version": SCORER_VERSION,
            "config_hash": config_hash,
            "source_file_hash": source_file_hash,
            "result_file_hash": _sha256(content),
            "evaluated_at": evaluated_at,
            "evaluator": self._evaluator_identity(provider, model),
            "warnings": _evaluator_overlap_warnings(matches, provider, model),
            "parameters": parameters,
            "system_prompt_hash": config["system_prompt_hash"],
            "user_prompt_hash": config["user_prompt_hash"],
            "system_prompt": system_prompt,
            "user_prompt": user_template,
            "items": item_results,
            "scored_count": scored_count,
            "review_count": review_count,
            "error_count": error_count,
            "recovered_count": recovered_count,
        }
        llm_data = existing_data.get("llm_evaluation")
        if not isinstance(llm_data, dict):
            llm_data = {"schema_version": 1, "runs": []}
        llm_data["runs"] = [run]
        existing_data["llm_evaluation"] = llm_data

        progress(
            {
                "stage": "saving",
                "current": processed_count,
                "total": total_count,
            }
        )
        self.repository.save(filename, content)
        self.metadata.evaluation_data(filename, existing_data)

        log_filename = self._finish_runtime_log(runtime_log, run, log_entries)
        return {
            "filename": filename,
            "scored_count": scored_count,
            "review_count": review_count,
            "error_count": error_count,
            "recovered_count": recovered_count,
            "skipped_count": sum(
                1
                for _topic, _index, item in self._eligible_items(original_content)
                for answer in item.get("answers", [])
                if isinstance(answer, dict) and "score" in answer
            ),
            "log_filename": log_filename,
            "run": run,
        }
