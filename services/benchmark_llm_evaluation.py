"""LLM-assisted scoring for open answers without embedding rubrics."""

import copy
import hashlib
import json
import secrets
from datetime import datetime, timezone
from pathlib import Path

from models.benchmark_metadata import BENCHMARK_METADATA
from models.evaluate_benchmark_settings import EVALUATE_BENCHMARK_SETTINGS
from services.benchmark_documents import BENCHMARK_ITEMS_KEY, BenchmarkRepository
from services.benchmark_evaluation import score_open_lexical_answer
from services.benchmark_evaluation_routing import (
    LLM_EXACT_TEXT,
    LLM_OPEN,
    evaluation_branch,
    is_implementation_item,
)
from services.response_guard import inspect_model_response


SCORER_VERSION = "llm-reference-v1.6"
METHOD = "llm.reference_comparison"
SEMANTIC_GRADED = "semantic_graded"
CODE_BINARY = "code_binary"
SEMANTIC_MODE_POLICY = """
Evaluation mode: semantic_graded. Judge the answer's meaning. Use the full
0-100 scale for complete, partial, incorrect, and contradictory answers. Do
not collapse uncertain or incomplete answers to only 0 or 100: use an
intermediate score when a meaningful part of the required claim is correct.
Reserve 100 for the complete required meaning and 0 for no useful correct
content or a central contradiction. Identify independently required results
from the question and reference, award proportional credit when only some are
present, and preserve required order. Key points are audit evidence, not
automatically equal-weight requirements; several can explain the same result.
Do not require an explanation unless the question asks for one.
""".strip()
CODE_BINARY_POLICY = """
Evaluation mode: code_binary. Judge whether the submitted code plausibly runs
and satisfies the behavior requested by the question. Return 100 only when it
does; otherwise return 0. A syntax, scope, undefined-name, signature, or logic
defect that prevents the requested behavior is a failure. Do not deduct for
style, formatting, or optional conveniences that the question did not request.
Intermediate scores are invalid in this mode.
Return one `key_point_results` row for every supplied key point, in order, for
audit evidence. Each row must contain `index`, `result`, `credit`, and
`evidence`; allowed pairs are met/1.0, partial/0.5, not_met/0.0, and
contradicted/0.0. These rows do not set the binary score.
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
You are performing a consistency reassessment because every model answer for
one benchmark item received zero from a non-LLM scorer. Evaluate one answer by
meaning against the reference response, accepted answers, and key points.

Use a 0-100 scale. Do not award points merely because an all-zero result looks
unlikely: preserve 0 for an incorrect or contradictory answer. A concise answer
can receive credit when it directly answers the question even if it omits
supporting context from the reference.

For every supplied key point, return one row in order with this structure:
{"index": 1, "result": "met", "credit": 1.0, "evidence": "brief evidence"}
Allowed result/credit pairs are met/1.0, partial/0.5, not_met/0.0, and
contradicted/0.0. If there are no key points, return an empty list. Set
fatal_error true only for a material contradiction or invalid answer.

Return exactly one JSON object with score, status, confidence, fatal_error,
key_point_results, and reason. Status must be scored or needs_review. Return no
Markdown or text outside the JSON object.
""".strip()
EMBEDDING_ADJUDICATION_SYSTEM_PROMPT = """
You are adjudicating an embedding-generated score for one open benchmark
answer. Judge the answer against the full reference response and every key
point. Detect contradictions and wrong conclusions even when the answer shares
many terms with the reference. A concise answer may receive partial or full
credit when it directly satisfies the requested result; omitted supporting
details reduce only the key points they affect.

Return one row for every key point in order:
{"index": 1, "result": "met", "credit": 1.0, "evidence": "brief evidence"}
Allowed result/credit pairs are met/1.0, partial/0.5, not_met/0.0, and
contradicted/0.0. Set fatal_error true when the answer's central conclusion
materially contradicts the reference; that makes the final score zero.

Return exactly one JSON object with score, status, confidence, fatal_error,
key_point_results, and reason. Status must be scored or needs_review. Return no
Markdown or text outside the JSON object.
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

    def __init__(self, message, attempts):
        super().__init__(message)
        self.attempts = attempts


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


class LlmEvaluationResponseParser:
    """Validate one evaluator response and recompute its rubric score."""

    @staticmethod
    def _json_objects(text):
        candidates = []
        start = None
        depth = 0
        in_string = False
        escaped = False
        for index, character in enumerate(text):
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
                if depth == 0:
                    start = index
                depth += 1
            elif character == "}" and depth:
                depth -= 1
                if depth == 0 and start is not None:
                    candidates.append(text[start:index + 1])
                    start = None
        return candidates

    @classmethod
    def _object(cls, raw_text):
        text = str(raw_text or "").strip()
        if not text:
            raise ValueError("The evaluation model returned an empty response.")
        candidates = [text, *cls._json_objects(text)]
        for candidate in candidates:
            try:
                value = json.loads(candidate)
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

    def parse(self, raw_text, key_points, evaluation_mode=SEMANTIC_GRADED):
        """Return a normalized result for the supplied key-point rubric."""
        payload = self._object(raw_text)
        status = payload.get("status")
        if status not in {"scored", "needs_review"}:
            raise ValueError("Evaluation status is invalid.")
        confidence = self._number(payload.get("confidence"), "confidence", 0, 1)
        fatal_error = payload.get("fatal_error")
        if not isinstance(fatal_error, bool):
            raise ValueError("Evaluation fatal_error must be boolean.")

        rows = payload.get("key_point_results")
        if not isinstance(rows, list) or len(rows) != len(key_points):
            raise ValueError(
                "Evaluation must return one result for every key point."
            )
        normalized_rows = []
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
            normalized_rows.append(
                {
                    "index": expected_index,
                    "result": result,
                    "credit": expected_credit,
                    "evidence": evidence.strip(),
                }
            )

        reported_score = payload.get("score")
        if reported_score is not None:
            reported_score = self._number(reported_score, "score", 0, 100)
        if evaluation_mode == CODE_BINARY:
            if reported_score is None and status != "needs_review":
                raise ValueError(
                    "Code evaluation may omit its score only for review."
                )
            if reported_score not in {None, 0.0, 100.0}:
                raise ValueError(
                    "Code evaluation score must be exactly 0 or 100."
                )
            score = 0.0 if fatal_error else reported_score
        else:
            if reported_score is None and status != "needs_review":
                raise ValueError(
                    "Evaluation score may be null only when review is required."
                )
            score = 0.0 if fatal_error else reported_score
        if confidence < 0.5:
            status = "needs_review"
        reason = payload.get("reason")
        if not isinstance(reason, str):
            raise ValueError("Evaluation reason must be text.")
        return {
            "method": METHOD,
            "evaluation_mode": evaluation_mode,
            "score": score,
            "status": status,
            "confidence": confidence,
            "fatal_error": fatal_error,
            "key_point_results": normalized_rows,
            "reason": reason.strip(),
            "reported_score": reported_score,
            "score_recomputed": reported_score != score,
        }


class BenchmarkLlmEvaluationService:
    """Score eligible unscored answers through the configured evaluator model."""

    MAX_TOKENS = 4096
    MAX_ATTEMPTS = 2

    @staticmethod
    def _model_scoring_method(prefix, provider, model):
        return f"{prefix} {provider}::{model}"

    def __init__(
        self,
        model_service,
        *,
        repository=None,
        metadata_repository=None,
        settings_repository=None,
        parser=None,
        response_inspector=inspect_model_response,
    ):
        self.model_service = model_service
        self.repository = repository or BenchmarkRepository()
        self.metadata = metadata_repository or BENCHMARK_METADATA
        self.settings = settings_repository or EVALUATE_BENCHMARK_SETTINGS
        self.parser = parser or LlmEvaluationResponseParser()
        self.response_inspector = response_inspector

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
                    if evaluation_branch(item) in {LLM_OPEN, LLM_EXACT_TEXT}:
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
        if is_implementation_item(item):
            return CODE_BINARY
        return SEMANTIC_GRADED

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
            "model_hash": None,
            "system_prompt_hash": _sha256(system_prompt),
            "user_prompt_hash": _sha256(user_prompt),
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
    ):
        benchmark_item = {
            key: copy.deepcopy(value)
            for key, value in item.items()
            if key != "answers"
        }
        evaluation_mode = self._evaluation_mode(item)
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
        if embedding_adjudication:
            effective_system_prompt = EMBEDDING_ADJUDICATION_SYSTEM_PROMPT
        elif universal_all_zero_fallback:
            effective_system_prompt = UNIVERSAL_ALL_ZERO_SYSTEM_PROMPT
        else:
            effective_system_prompt = system_prompt
            if evaluation_branch(item) == LLM_EXACT_TEXT:
                effective_system_prompt += "\n\n" + SEMANTIC_EXACT_POLICY
            if all_zero_fallback:
                effective_system_prompt += "\n\n" + ALL_ZERO_FALLBACK_POLICY
        effective_system_prompt += "\n\n" + (
            CODE_BINARY_POLICY
            if evaluation_mode == CODE_BINARY
            else SEMANTIC_MODE_POLICY
        )
        messages = [
            {"role": "system", "content": effective_system_prompt},
            {"role": "user", "content": user_prompt},
        ]
        attempts = []
        for attempt_number in range(1, self.MAX_ATTEMPTS + 1):
            try:
                raw, usage = self.model_service.chat_completion_with_params(
                    provider,
                    model,
                    messages,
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
                attempts.append(
                    {"attempt": attempt_number, "error": str(error)}
                )
                if attempt_number == self.MAX_ATTEMPTS:
                    raise BenchmarkLlmResponseError(str(error), attempts) from error
                if retry_callback is not None:
                    retry_callback(attempt_number, str(error))
                continue

            raw_text = raw if isinstance(raw, str) else str(raw or "")
            response_guard = self.response_inspector(provider, model, raw_text)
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
                )
            try:
                result = self.parser.parse(
                    raw_text,
                    item["key_points"],
                    evaluation_mode=evaluation_mode,
                )
            except ValueError as error:
                debug["error"] = str(error)
                if attempt_number == self.MAX_ATTEMPTS:
                    raise BenchmarkLlmResponseError(
                        str(error), attempts
                    ) from error
                if retry_callback is not None:
                    retry_callback(attempt_number, str(error))
                continue
            return result, {
                "request_body": {
                    "model": model,
                    "messages": messages,
                    **parameters,
                },
                "attempt_count": attempt_number,
                "attempts": attempts,
                **debug,
            }
        raise BenchmarkLlmResponseError(
            "The evaluation model did not return a usable response.", attempts
        )

    @staticmethod
    def _needs_all_zero_fallback(item, answers, evaluations):
        """Return whether a semantic-exact item needs a consistency retry."""
        if evaluation_branch(item) != LLM_EXACT_TEXT:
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
    ):
        """Adjudicate explicitly flagged embedding answers with the LLM."""
        answer_keys = set(answer_keys)
        return self._evaluate_selected_answers(
            filename,
            {(topic, item_index) for topic, item_index, _answer in answer_keys},
            progress_callback=progress_callback,
            mode="embedding_adjudication",
            answer_keys=answer_keys,
        )

    def _evaluate_selected_answers(
        self,
        filename,
        item_keys,
        *,
        progress_callback=None,
        mode,
        answer_keys=None,
    ):
        """Run one auditable LLM reassessment mode over explicit answers."""
        targets = set(item_keys)
        if not targets:
            return None
        answer_keys = set(answer_keys or ())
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
        error_count = 0
        item_results = []
        log_entries = []
        evaluator_scoring_method = self._model_scoring_method(
            "zero recovery" if is_recovery else "llm",
            provider,
            model,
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
                }
                try:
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
                    )
                except InterruptedError:
                    raise
                except Exception as error:
                    error_count += 1
                    evaluation.update(
                        {
                            "method": method_name,
                            "score": answer.get("score"),
                            "status": "error",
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
                    replacement = result.get("score") is not None and (
                        result["score"] > 0 if is_recovery else True
                    )
                    if replacement:
                        answer["score"] = result["score"]
                        answer["scoring_method"] = self._model_scoring_method(
                            "zero recovery" if is_recovery else "llm",
                            provider,
                            model,
                        )
                        replaced_count += 1
                    evaluation.update(
                        {
                            **result,
                            "method": method_name,
                            "replaced": replacement,
                            "raw_response_hash": debug[
                                "raw_response_hash"
                            ],
                            "usage": _json_safe(debug["usage"]),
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
            item_results.append(
                {
                    "topic": topic,
                    "item_index": item_index,
                    "item_hash": _sha256(
                        self._item_identity(metadata["category"], topic, item)
                    ),
                    "source_branch": evaluation_branch(item),
                    "evaluations": evaluations,
                }
            )

        evaluated_at = datetime.now(timezone.utc).isoformat()
        run = {
            "scorer_version": SCORER_VERSION,
            "method": method_name,
            "config_hash": _sha256(config),
            "source_file_hash": _sha256(original_content),
            "result_file_hash": _sha256(content),
            "evaluated_at": evaluated_at,
            "evaluator": {
                "provider": provider,
                "model": model,
                "model_hash": None,
            },
            "policy_hash": config[
                "universal_all_zero_policy_hash"
                if is_recovery
                else "embedding_adjudication_policy_hash"
            ],
            "items": item_results,
            "evaluated_count": processed_count,
            "replaced_count": replaced_count,
            "error_count": error_count,
        }
        existing_data = self.metadata.evaluation_data(filename) or {}
        fallback_data = existing_data.get(storage_key)
        if not isinstance(fallback_data, dict):
            fallback_data = {"schema_version": 1, "runs": []}
        runs = fallback_data.get("runs")
        if not isinstance(runs, list):
            runs = []
        fallback_data["runs"] = [*runs, run]
        existing_data[storage_key] = fallback_data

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
                f"{Path(filename).stem}-{stage_prefix}-{timestamp}.json"
            )
            self.repository.save_json_log(
                log_filename,
                {
                    "filename": filename,
                    "run": run,
                    "entries": log_entries,
                },
            )
        return {
            "filename": filename,
            "evaluated_count": processed_count,
            "replaced_count": replaced_count,
            "error_count": error_count,
            "log_filename": log_filename,
            "run": run,
        }

    def evaluate(self, filename, progress_callback=None):
        """Evaluate eligible unscored answers and atomically persist results."""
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
        error_count = 0

        processed_count = 0
        for item_position, (topic, item_index, item, answers) in enumerate(
            matches, 1
        ):
            evaluations = []
            item_identity = self._item_identity(metadata["category"], topic, item)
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
                progress({"stage": "scoring", **progress_context})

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
                try:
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
                    )
                except BenchmarkLlmResponseError as error:
                    error_count += 1
                    evaluation.update(
                        {
                            "method": METHOD,
                            "status": "error",
                            "score": None,
                            "error": str(error),
                            "attempts": _json_safe(error.attempts),
                        }
                    )
                    log_entries.append(
                        {
                            "topic": topic,
                            "item_index": item_index,
                            "answer_index": answer_index,
                            "error": str(error),
                            "attempts": _json_safe(error.attempts),
                        }
                    )
                    progress(
                        {
                            "stage": "failed",
                            **progress_context,
                            "error": str(error),
                        }
                    )
                except Exception as error:
                    error_count += 1
                    evaluation.update(
                        {
                            "method": METHOD,
                            "status": "error",
                            "score": None,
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
                    if result["score"] is not None:
                        answer["score"] = result["score"]
                        answer["scoring_method"] = self._model_scoring_method(
                            "llm", provider, model
                        )
                    evaluation.update(
                        {
                            **result,
                            "raw_response_hash": debug["raw_response_hash"],
                            "usage": _json_safe(debug["usage"]),
                        }
                    )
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
                            "status": result["status"],
                            "scoring_method": answer.get(
                                "scoring_method", evaluator_scoring_method
                            ),
                        }
                    )
                evaluations.append(evaluation)
                processed_count += 1

            if self._needs_all_zero_fallback(item, answers, evaluations):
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
                        fallback_result, fallback_debug = self._evaluate_answer(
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
                        )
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
                        answer["score"] = fallback_result["score"]
                        answer["scoring_method"] = self._model_scoring_method(
                            "zero recovery", provider, model
                        )
                        evaluation.update(
                            {
                                **fallback_result,
                                "raw_response_hash": fallback_debug[
                                    "raw_response_hash"
                                ],
                                "usage": _json_safe(
                                    fallback_debug["usage"]
                                ),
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
                            answer["score"] = lexical_result["score"]
                            answer["scoring_method"] = (
                                self._model_scoring_method(
                                    "zero recovery", provider, model
                                )
                            )
                            evaluation.update(lexical_result)
            item_results.append(
                {
                    "topic": topic,
                    "item_index": item_index,
                    "item_hash": _sha256(item_identity),
                    "answer_type": item.get("answer_type"),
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
            "evaluator": {
                "provider": provider,
                "model": model,
                "model_hash": None,
            },
            "parameters": parameters,
            "system_prompt_hash": config["system_prompt_hash"],
            "user_prompt_hash": config["user_prompt_hash"],
            "system_prompt": system_prompt,
            "user_prompt": user_template,
            "items": item_results,
            "scored_count": scored_count,
            "error_count": error_count,
        }
        llm_data = existing_data.get("llm_evaluation")
        if not isinstance(llm_data, dict):
            llm_data = {"schema_version": 1, "runs": []}
        runs = llm_data.get("runs")
        if not isinstance(runs, list):
            runs = []
        llm_data["runs"] = [*runs, run]
        existing_data["llm_evaluation"] = llm_data

        progress(
            {
                "stage": "saving",
                "current": processed_count,
                "total": total_count,
            }
        )
        self.repository.save(filename, content)
        try:
            self.metadata.evaluation_data(filename, existing_data)
        except Exception:
            self.repository.save(filename, original_content)
            raise

        log_filename = None
        if settings.get("create_log"):
            timestamp = datetime.now().strftime("%Y%m%d-%H%M%S")
            log_filename = f"{Path(filename).stem}-evaluation-{timestamp}.json"
            self.repository.save_json_log(
                log_filename,
                {
                    "filename": filename,
                    "run": run,
                    "entries": log_entries,
                },
            )
        return {
            "filename": filename,
            "scored_count": scored_count,
            "error_count": error_count,
            "skipped_count": sum(
                1
                for _topic, _index, item in self._eligible_items(original_content)
                for answer in item.get("answers", [])
                if isinstance(answer, dict) and "score" in answer
            ),
            "log_filename": log_filename,
            "run": run,
        }
