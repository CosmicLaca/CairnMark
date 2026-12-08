"""Build and parse benchmark Auto review requests."""

import json
import re

from models.auto_review_settings import AUTO_REVIEW_SETTINGS
from models.benchmark_metadata import BENCHMARK_METADATA
from services.benchmark_documents import read_prompt_template
from services.response_guard import inspect_model_response


class BenchmarkReviewError(ValueError):
    """Describe a review failure with its intended HTTP status and details."""

    def __init__(self, message, status=400, debug=None):
        super().__init__(message)
        self.status = status
        self.debug = debug


class BenchmarkReviewParser:
    """Extract an explanation and benchmark proposal from model text."""

    PROPOSAL_KEYS = {
        "response",
        "answer_type",
        "accepted_answers",
        "numeric_tolerance",
        "key_points",
    }

    @staticmethod
    def repair_truncated_json(text):
        """Return a best-effort repair of one truncated JSON value."""
        candidate = (text or "").strip()
        if not candidate:
            return candidate
        if candidate.endswith("\\"):
            candidate = candidate[:-1]
        sanitized = []
        in_string = False
        escaped = False
        for character in candidate:
            if escaped:
                sanitized.append(character)
                escaped = False
                continue
            if character == "\\":
                sanitized.append(character)
                escaped = True
                continue
            if character == '"':
                sanitized.append(character)
                in_string = not in_string
                continue
            if in_string and character in "\n\r\t":
                sanitized.append({"\n": "\\n", "\r": "\\r", "\t": "\\t"}[character])
                continue
            if in_string and ord(character) < 32:
                continue
            sanitized.append(character)
        candidate = "".join(sanitized)

        in_string = False
        escaped = False
        stack = []
        for character in candidate:
            if escaped:
                escaped = False
                continue
            if character == "\\":
                escaped = True
                continue
            if character == '"':
                in_string = not in_string
                continue
            if in_string:
                continue
            if character in "{[":
                stack.append("}" if character == "{" else "]")
            elif character in "}]" and stack and character == stack[-1]:
                stack.pop()
        repaired = candidate + ('"' if in_string else "")
        repaired = re.sub(r"[,:]\s*$", "", repaired)
        return repaired + "".join(reversed(stack))

    @staticmethod
    def json_objects(text):
        """Return top-level JSON object candidates found in text."""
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
            elif character == "}" and depth > 0:
                depth -= 1
                if depth == 0 and start is not None:
                    candidates.append(text[start : index + 1])
                    start = None
        if depth > 0 and start is not None:
            candidates.append(text[start:])
        return candidates

    @classmethod
    def parse_json(cls, candidate):
        """Parse one complete or repairable JSON object candidate."""
        for value in (candidate, cls.repair_truncated_json(candidate)):
            try:
                parsed = json.loads(value)
            except json.JSONDecodeError:
                continue
            if isinstance(parsed, dict):
                return parsed
        return None

    @classmethod
    def is_proposal(cls, value):
        """Return whether an object contains benchmark review fields."""
        return isinstance(value, dict) and bool(cls.PROPOSAL_KEYS & value.keys())

    def parse(self, raw_text):
        """Return the normalized explanation and proposed item."""
        text = (raw_text or "").strip()
        if not text:
            raise ValueError("The review model returned an empty response.")
        fenced_match = re.search(
            r"```(?:json)?\s*(\{.*?\})\s*```",
            text,
            re.DOTALL,
        )
        json_text = fenced_match.group(1) if fenced_match else None
        if not json_text:
            open_fence = re.search(r"```(?:json)?\s*(\{.*)", text, re.DOTALL)
            if open_fence:
                json_text = open_fence.group(1).split("```", 1)[0].rstrip()
        candidates = [json_text] if json_text else []
        start, end = text.find("{"), text.rfind("}")
        if start != -1:
            whole = text[start : end + 1] if end > start else text[start:]
            if whole not in candidates:
                candidates.append(whole)
        for object_text in self.json_objects(text):
            if object_text not in candidates:
                candidates.append(object_text)
        split = re.search(
            r'\n\s*(?=\{\s*"(?:response|answer_type|accepted_answers|key_points|numeric_tolerance|proposed_item|request)"\s*:)',
            text,
        )
        if split:
            prefix = text[: split.start()].strip()
            suffix = text[split.start() :].strip()
            if prefix.startswith("{"):
                for part in (
                    prefix if prefix.endswith("}") else prefix + "\n}",
                    suffix,
                ):
                    if part not in candidates:
                        candidates.append(part)

        parsed_objects = [
            parsed
            for parsed in (self.parse_json(candidate) for candidate in candidates)
            if parsed is not None
        ]
        if not parsed_objects:
            raise ValueError("The review model did not return a valid JSON proposal.")
        for value in parsed_objects:
            proposed_item = value.get("proposed_item")
            if isinstance(proposed_item, dict):
                return {
                    "explanation": self._default_explanation(value.get("explanation")),
                    "proposed_item": proposed_item,
                }
        proposed = next(
            (value for value in parsed_objects if self.is_proposal(value)),
            parsed_objects[0],
        )
        explanation = self._explanation(
            text,
            parsed_objects,
            proposed,
            fenced_match,
        )
        return {"explanation": explanation, "proposed_item": proposed}

    def _explanation(self, text, parsed_objects, proposed, fenced_match):
        for value in parsed_objects:
            if value is proposed or set(value) - {"explanation"}:
                continue
            explanation = str(value.get("explanation") or "").strip()
            if explanation:
                return explanation
        explanation = text
        if fenced_match:
            explanation = (
                text[: fenced_match.start()] + text[fenced_match.end() :]
            ).strip()
        else:
            fence_start = re.search(r"```(?:json)?\s*\{", text, re.DOTALL)
            if fence_start:
                explanation = text[: fence_start.start()].strip()
        explanation = re.sub(r"\n{3,}", "\n\n", explanation).strip()
        if explanation:
            parsed = self.parse_json(explanation)
            if self.is_proposal(parsed):
                explanation = ""
            elif isinstance(parsed, dict) and set(parsed) <= {"explanation"}:
                explanation = str(parsed.get("explanation") or "").strip()
        return self._default_explanation(explanation)

    @staticmethod
    def _default_explanation(value):
        return str(value or "").strip() or (
            "Review completed. Proposed JSON is shown below."
        )


BENCHMARK_REVIEW_PARSER = BenchmarkReviewParser()


class BenchmarkReviewService:
    """Prepare, execute, and normalize one benchmark item review."""

    MAIN_PARAMETER_DEFAULTS = {
        "temperature": 0.2,
        "top_p": 1.0,
        "top_k": 40,
        "min_p": 0.05,
    }
    NON_LOCAL_PARAMETERS = frozenset(
        {"temperature", "top_p", "top_k", "min_p", "max_tokens"}
    )

    def __init__(
        self,
        model_service,
        *,
        settings_repository=AUTO_REVIEW_SETTINGS,
        metadata_repository=BENCHMARK_METADATA,
        parser=BENCHMARK_REVIEW_PARSER,
        prompt_reader=read_prompt_template,
        response_inspector=inspect_model_response,
    ):
        self.model_service = model_service
        self.settings = settings_repository
        self.metadata = metadata_repository
        self.parser = parser
        self.prompt_reader = prompt_reader
        self.response_inspector = response_inspector

    def settings_payload(self):
        """Return saved review settings with external prompt fallbacks."""
        saved = self.settings.get()
        saved_system_prompt = str(saved.get("system_prompt") or "").strip()
        return {
            "model": saved.get("model", ""),
            "system_prompt": saved_system_prompt
            or self.prompt_reader("review_system.md"),
            "system_prompt_is_saved": bool(saved_system_prompt),
            "user_prompt_template": self.prompt_reader("review_user.md"),
            "generation_params": saved.get("generation_params", {}) or {},
            "use_lora": bool(saved.get("use_lora", False)),
        }

    @staticmethod
    def _number(parameters, key, default):
        value = parameters.get(key, default)
        if value is None or isinstance(value, bool):
            return default
        try:
            return float(value)
        except (TypeError, ValueError):
            return default

    def _request(self, data, item, settings):
        filename = str(data.get("filename") or "").strip()
        category = str(data.get("category") or "").strip()
        difficulty = str(data.get("difficulty") or "").strip()
        if filename and (not category or not difficulty):
            metadata = self.metadata.metadata(filename) or {}
            category = category or str(metadata.get("category") or "").strip()
            difficulty = difficulty or str(
                metadata.get("difficulty") or ""
            ).strip()

        model_value = str(settings.get("model") or "").strip()
        if not model_value or "::" not in model_value:
            raise BenchmarkReviewError(
                "Select a Review model in Auto review settings."
            )
        provider, model = model_value.split("::", 1)
        system_prompt = str(settings.get("system_prompt") or "").strip()
        system_prompt = system_prompt or self.prompt_reader("review_system.md")
        original_request = item.get("request", "")
        review_item = {key: value for key, value in item.items() if key != "request"}
        user_prompt = (
            self.prompt_reader("review_user.md")
            .replace("{{request}}", str(original_request))
            .replace(
                "{{benchmark_item}}",
                json.dumps(review_item, indent=2, ensure_ascii=False),
            )
            .replace("{{category}}", category)
            .replace("{{topic}}", str(data.get("topic") or "").strip())
            .replace("{{difficulty}}", difficulty)
        )
        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ]

        saved_parameters = settings.get("generation_params") or {}
        parameters = (
            dict(saved_parameters) if isinstance(saved_parameters, dict) else {}
        )
        if provider != "llama.cpp":
            parameters = {
                key: value
                for key, value in parameters.items()
                if key in self.NON_LOCAL_PARAMETERS
            }
        main = {
            key: self._number(parameters, key, default)
            for key, default in self.MAIN_PARAMETER_DEFAULTS.items()
        }
        main["top_k"] = int(main["top_k"])
        raw_max_tokens = parameters.get("max_tokens")
        try:
            max_tokens = (
                int(raw_max_tokens)
                if raw_max_tokens is not None
                and not isinstance(raw_max_tokens, bool)
                else None
            )
        except (TypeError, ValueError):
            max_tokens = None
        if max_tokens is not None and max_tokens <= 0:
            max_tokens = None

        extra = {
            key: value
            for key, value in parameters.items()
            if key not in self.NON_LOCAL_PARAMETERS
        }
        extra.update(
            {"enable_thinking": False, "cache_prompt": True, "stream": False}
        )
        use_saved_lora = data.get("use_lora")
        if not isinstance(use_saved_lora, bool):
            use_saved_lora = None
        request_body = {
            "model": model,
            "messages": messages,
            **main,
            **{key: value for key, value in extra.items() if value is not None},
        }
        if max_tokens is not None:
            request_body["max_tokens"] = max_tokens
        request_body.update(
            self.model_service._llama_lora_extra_body(
                provider,
                model,
                use_saved_lora=use_saved_lora,
            )
        )
        return {
            "provider": provider,
            "model": model,
            "model_value": model_value,
            "messages": messages,
            "main": main,
            "max_tokens": max_tokens,
            "extra": extra,
            "use_saved_lora": use_saved_lora,
            "request_body": request_body,
            "original_request": original_request,
        }

    def run(self, data):
        """Execute one configured review and return its normalized proposal."""
        item = data.get("item")
        if not isinstance(item, dict):
            raise BenchmarkReviewError("Benchmark item is required.")
        request_data = self._request(data, item, self.settings.get())
        main = request_data["main"]
        raw, usage = self.model_service.chat_completion_with_params(
            request_data["provider"],
            request_data["model"],
            request_data["messages"],
            main["temperature"],
            main["top_p"],
            main["top_k"],
            max_tokens=request_data["max_tokens"],
            min_p=main["min_p"],
            timeout=300,
            extra_parameters=request_data["extra"],
            use_saved_lora=request_data["use_saved_lora"],
        )
        raw_text = raw if isinstance(raw, str) else str(raw or "")
        debug = {
            "provider": request_data["provider"],
            "model": request_data["model"],
            "usage": usage,
            "raw_response": raw_text,
        }
        response_guard = self.response_inspector(
            request_data["provider"],
            request_data["model"],
            raw_text,
        )
        if response_guard and response_guard["blocked"]:
            debug["response_guard"] = response_guard
            raise BenchmarkReviewError(
                "Malicious response detected. The review response was blocked.",
                422,
                debug,
            )
        try:
            payload = self.parser.parse(raw_text)
        except ValueError as error:
            raise BenchmarkReviewError(str(error), 502, debug) from error

        proposed_item = payload.get("proposed_item")
        if isinstance(proposed_item, dict):
            payload["proposed_item"] = {
                "request": request_data["original_request"],
                **{
                    key: value
                    for key, value in proposed_item.items()
                    if key != "request"
                },
            }
        payload.update(
            {
                "model": request_data["model_value"],
                "debug": debug,
                "request_body": request_data["request_body"],
            }
        )
        if response_guard is not None:
            payload["response_guard"] = response_guard
        return payload
