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
from services.benchmark_evaluation_routing import (
    LLM_EXACT_TEXT,
    LLM_OPEN,
    evaluation_branch,
)
from services.response_guard import inspect_model_response


SCORER_VERSION = "llm-reference-v1.1"
METHOD = "llm.reference_comparison"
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

    def parse(self, raw_text, key_points):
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
        if key_points:
            calculated_score = round(
                100 * sum(row["credit"] for row in normalized_rows)
                / len(key_points),
                2,
            )
            score = 0.0 if fatal_error else calculated_score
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
    ):
        benchmark_item = {
            key: copy.deepcopy(value)
            for key, value in item.items()
            if key != "answers"
        }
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
            },
        )
        messages = [
            {"role": "system", "content": system_prompt},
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
                result = self.parser.parse(raw_text, item["key_points"])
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

        def progress(event):
            if progress_callback is not None:
                progress_callback({"type": "progress", **event})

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
                        }
                    )
                evaluations.append(evaluation)
                processed_count += 1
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
