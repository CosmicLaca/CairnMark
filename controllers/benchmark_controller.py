"""Controller and view context for benchmark file organization."""

import json
import re
import time
from pathlib import Path

from flask import (
    abort,
    current_app,
    jsonify,
    redirect,
    render_template,
    request,
    url_for,
)

from models.benchmark_metadata import BENCHMARK_METADATA
from models.auto_review_settings import AUTO_REVIEW_SETTINGS
from models.run_benchmark_settings import RUN_BENCHMARK_SETTINGS
from services.benchmark_categories import (
    UNCATEGORIZED,
    category_names,
    create_category,
    normalize_new_category,
)
from services.benchmark_documents import (
    DIFFICULTY_LEVELS,
    BenchmarkRepository,
    build_benchmark_log,
    group_benchmarks,
    has_model_answers,
    read_prompt_template,
)
from services.chat_requests import ChatRequestWorkflow
from services.model_providers import (
    ModelProviderService,
    ProviderCatalogError,
    ProviderOfflineError,
    ProviderValidationError,
)


MAX_NOTES_LENGTH = 2000
MAX_GENERATION_PROMPT_LENGTH = 10000
MAX_MODEL_NAME_LENGTH = 200


class BenchmarkController:
    """Organize benchmark files and render their saved metadata."""

    def __init__(
        self,
        service=None,
        repository=None,
        metadata_repository=None,
        settings_repository=None,
    ):
        self.service = service or ModelProviderService()
        self.repository = repository or BenchmarkRepository()
        self.metadata = metadata_repository or BENCHMARK_METADATA
        self.settings = settings_repository or RUN_BENCHMARK_SETTINGS

    def list_files(self):
        """Return prompt JSON filenames in stable display order."""
        try:
            return self.repository.list_files()
        except OSError:
            current_app.logger.exception(
                "Could not read benchmark prompts from %s",
                self.repository.directory,
            )
            return []

    def _catalog_context(self, filenames, prompt_filename):
        """Build the shared selector context for run and evaluation pages."""
        metadata = self.metadata.for_files(filenames)
        return {
            "benchmark_files": filenames,
            "benchmark_groups": group_benchmarks(filenames, metadata),
            "active_models": self.service.active_models(),
            "run_system_prompt": read_prompt_template(prompt_filename),
        }

    def selection_context(self):
        """Build categorized benchmark data for the selection page."""
        benchmark_files = self.list_files()
        context = self._catalog_context(
            benchmark_files,
            "run_benchmark-SYSTEM.md",
        )
        context["run_benchmark_settings"] = self.settings.get()
        context["auto_review_settings"] = self._auto_review_payload()
        return context

    @staticmethod
    def _validate_generation_parameters(parameters):
        """Validate the run page's allowlisted sampling parameters."""
        ranges = {
            "temperature": (0, 2),
            "top_p": (0, 1),
            "top_k": (0, 200),
            "min_p": (0, 1),
            "seed": (-1, 4294967295),
        }
        cleaned = {}
        for name, (minimum, maximum) in ranges.items():
            value = parameters.get(name)
            if value in (None, ""):
                cleaned[name] = None
                continue
            converter = int if name in {"top_k", "seed"} else float
            try:
                value = converter(value)
            except (TypeError, ValueError) as error:
                raise ValueError(
                    f"{name.replace('_', ' ').title()} must be a valid number."
                ) from error
            if value < minimum or value > maximum:
                raise ValueError(
                    f"{name.replace('_', ' ').title()} must be between "
                    f"{minimum} and {maximum}."
                )
            cleaned[name] = value
        return cleaned

    def save_generation_settings(self):
        """Persist settings used only while running benchmark JSON files."""
        data = request.get_json(silent=True) or {}
        try:
            saved = {
                **self._validate_generation_parameters(data),
                "randomize_seed": bool(data.get("randomize_seed", False)),
                "create_log": bool(data.get("create_log", False)),
            }
            saved = self.settings.save(saved)
        except ValueError as error:
            return jsonify({"error": str(error)}), 400
        return jsonify(saved)

    def _auto_review_payload(self):
        """Return Auto review settings with file defaults for prompts."""
        saved = AUTO_REVIEW_SETTINGS.get()
        saved_system_prompt = (saved.get("system_prompt") or "").strip()
        system_prompt = saved_system_prompt or read_prompt_template(
            "review_system.md"
        )
        return {
            "model": saved.get("model", ""),
            "system_prompt": system_prompt,
            "system_prompt_is_saved": bool(saved_system_prompt),
            "user_prompt_template": read_prompt_template("review_user.md"),
            "generation_params": saved.get("generation_params", {}) or {},
            "use_lora": bool(saved.get("use_lora", False)),
        }

    def auto_review_settings(self):
        """Return saved Auto review settings."""
        return jsonify(self._auto_review_payload())

    def save_auto_review_settings(self):
        """Persist Auto review settings."""
        data = request.get_json(silent=True) or {}
        try:
            AUTO_REVIEW_SETTINGS.save(data)
        except ValueError as error:
            return jsonify({"error": str(error)}), 400
        return jsonify(self._auto_review_payload())

    def reset_auto_review_system_prompt(self):
        """Delete saved system prompt and fall back to the external file."""
        AUTO_REVIEW_SETTINGS.reset_system_prompt()
        return jsonify(self._auto_review_payload())

    @staticmethod
    def _repair_truncated_json(text):
        """Best-effort repair for truncated JSON objects."""
        candidate = (text or "").strip()
        if not candidate:
            return candidate
        # Drop trailing incomplete escape.
        if candidate.endswith("\\"):
            candidate = candidate[:-1]

        # Escape raw control chars inside strings for robustness.
        sanitized = []
        in_string = False
        escape = False
        for char in candidate:
            if escape:
                sanitized.append(char)
                escape = False
                continue
            if char == "\\":
                sanitized.append(char)
                escape = True
                continue
            if char == '"':
                sanitized.append(char)
                in_string = not in_string
                continue
            if in_string and char == "\n":
                sanitized.append("\\n")
                continue
            if in_string and char == "\r":
                sanitized.append("\\r")
                continue
            if in_string and char == "\t":
                sanitized.append("\\t")
                continue
            if in_string and ord(char) < 32:
                continue
            sanitized.append(char)
            if not in_string:
                if char in "{[":
                    pass
                elif char in "}]":
                    pass
        candidate = "".join(sanitized)

        in_string = False
        escape = False
        stack = []
        for char in candidate:
            if escape:
                escape = False
                continue
            if char == "\\":
                escape = True
                continue
            if char == '"':
                in_string = not in_string
                continue
            if in_string:
                continue
            if char in "{[":
                stack.append("}" if char == "{" else "]")
            elif char in "}]" and stack and char == stack[-1]:
                stack.pop()
        repaired = candidate
        if in_string:
            repaired += '"'
        # Remove trailing comma/colon fragments.
        repaired = re.sub(r"[,:]\s*$", "", repaired)
        while stack:
            repaired += stack.pop()
        return repaired

    @staticmethod
    @staticmethod
    def _extract_json_objects(text):
        """Return top-level JSON object candidates found in text."""
        candidates = []
        start = None
        depth = 0
        in_string = False
        escape = False
        for index, char in enumerate(text):
            if in_string:
                if escape:
                    escape = False
                elif char == "\\":
                    escape = True
                elif char == '"':
                    in_string = False
                continue
            if char == '"':
                in_string = True
            elif char == "{":
                if depth == 0:
                    start = index
                depth += 1
            elif char == "}" and depth > 0:
                depth -= 1
                if depth == 0 and start is not None:
                    candidates.append(text[start : index + 1])
                    start = None
        if depth > 0 and start is not None:
            candidates.append(text[start:])
        return candidates

    @staticmethod
    def _looks_like_review_proposal(obj):
        """Heuristic: object contains benchmark review item fields."""
        if not isinstance(obj, dict):
            return False
        proposal_keys = {
            "response",
            "answer_type",
            "accepted_answers",
            "numeric_tolerance",
            "key_points",
        }
        return bool(proposal_keys.intersection(obj.keys()))

    @classmethod
    def _parse_json_candidate(cls, candidate):
        for value in (candidate, BenchmarkController._repair_truncated_json(candidate)):
            try:
                parsed = json.loads(value)
            except json.JSONDecodeError:
                continue
            if isinstance(parsed, dict):
                return parsed
        return None

    def _extract_review_payload(self, raw_text):
        """Extract explanation and proposed JSON item from a review response."""
        text = (raw_text or "").strip()
        if not text:
            raise ValueError("The review model returned an empty response.")

        # 1) Current behavior: fenced JSON block first.
        match = re.search(r"```(?:json)?\s*(\{.*?\})\s*```", text, re.DOTALL)
        json_text = match.group(1) if match else None
        if not json_text:
            fenced = re.search(r"```(?:json)?\s*(\{.*)", text, re.DOTALL)
            if fenced:
                json_text = fenced.group(1)
        candidates = []
        if json_text:
            candidates.append(json_text)
        # 2) Original whole-range fallback.
        start = text.find("{")
        end = text.rfind("}")
        if start != -1 and end != -1 and end > start:
            whole = text[start : end + 1]
            if whole not in candidates:
                candidates.append(whole)
        elif start != -1:
            tail = text[start:]
            if tail not in candidates:
                candidates.append(tail)
        # 3) Fault-tolerant: individual top-level JSON objects.
        for obj_text in self._extract_json_objects(text):
            if obj_text not in candidates:
                candidates.append(obj_text)
        # 4) Repair: missing closing brace between explanation object and proposal object.
        split_match = re.search(
            r'\n\s*(?=\{\s*"(?:response|answer_type|accepted_answers|key_points|numeric_tolerance|proposed_item|request)"\s*:)',
            text,
        )
        if split_match:
            prefix = text[: split_match.start()].strip()
            suffix = text[split_match.start() :].strip()
            if prefix.startswith("{"):
                repaired_prefix = prefix if prefix.endswith("}") else prefix + "\n}"
                for part in (repaired_prefix, suffix):
                    if part not in candidates:
                        candidates.append(part)

        parsed_objects = []
        for candidate in candidates:
            parsed = self._parse_json_candidate(candidate)
            if parsed is not None:
                parsed_objects.append(parsed)

        if not parsed_objects:
            raise ValueError("The review model did not return a valid JSON proposal.")

        # Prefer explicit wrapper shape.
        for obj in parsed_objects:
            proposed_item = obj.get("proposed_item")
            if isinstance(proposed_item, dict):
                explanation = str(obj.get("explanation") or "").strip()
                return {
                    "explanation": explanation or "Review completed. Proposed JSON is shown below.",
                    "proposed_item": proposed_item,
                }

        # Prefer object that looks like a benchmark proposal.
        proposed = None
        for obj in parsed_objects:
            if self._looks_like_review_proposal(obj):
                proposed = obj
                break
        if proposed is None:
            proposed = parsed_objects[0]

        # Explanation: prefer a separate explanation-only object, else surrounding text.
        explanation = ""
        for obj in parsed_objects:
            if obj is proposed:
                continue
            if set(obj.keys()) <= {"explanation"} and str(obj.get("explanation") or "").strip():
                explanation = str(obj.get("explanation") or "").strip()
                break
        if not explanation:
            explanation = text
            if match:
                explanation = (text[: match.start()] + text[match.end() :]).strip()
            else:
                fenced_start = re.search(r"```(?:json)?\s*\{", text, re.DOTALL)
                if fenced_start:
                    explanation = text[: fenced_start.start()].strip()
            explanation = re.sub(r"\n{3,}", "\n\n", explanation).strip()
            if explanation:
                maybe = self._parse_json_candidate(explanation)
                if isinstance(maybe, dict) and self._looks_like_review_proposal(maybe):
                    explanation = ""
                elif isinstance(maybe, dict) and set(maybe.keys()) <= {"explanation"}:
                    explanation = str(maybe.get("explanation") or "").strip()
        if not explanation:
            explanation = "Review completed. Proposed JSON is shown below."
        return {"explanation": explanation, "proposed_item": proposed}

    def run_auto_review(self):
        """Run Auto review for one benchmark item and return a proposal."""
        data = request.get_json(silent=True) or {}
        item = data.get("item")
        if not isinstance(item, dict):
            return jsonify({"error": "Benchmark item is required."}), 400
        filename = str(data.get("filename") or "").strip()
        topic = str(data.get("topic") or "").strip()
        category = str(data.get("category") or "").strip()
        difficulty = str(data.get("difficulty") or "").strip()
        if filename:
            metadata = self.metadata.metadata(filename) or {}
            if not category:
                category = str(metadata.get("category") or "").strip()
            if not difficulty:
                difficulty = str(metadata.get("difficulty") or "").strip()

        settings = AUTO_REVIEW_SETTINGS.get()
        model_value = (settings.get("model") or "").strip()
        if not model_value or "::" not in model_value:
            return jsonify({"error": "Select a Review model in Auto review settings."}), 400
        provider, model = model_value.split("::", 1)
        system_prompt = (settings.get("system_prompt") or "").strip() or read_prompt_template(
            "review_system.md"
        )
        user_template = read_prompt_template("review_user.md")
        original_request = item.get("request", "")
        review_item = {
            key: value for key, value in item.items() if key != "request"
        }
        user_prompt = (
            user_template.replace("{{request}}", str(original_request))
            .replace("{{benchmark_item}}", json.dumps(review_item, indent=2, ensure_ascii=False))
            .replace("{{category}}", category)
            .replace("{{topic}}", topic)
            .replace("{{difficulty}}", difficulty)
        )
        messages = [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ]

        saved_params = settings.get("generation_params") or {}
        if not isinstance(saved_params, dict):
            saved_params = {}
        allowed_non_local = {"temperature", "top_p", "top_k", "min_p", "max_tokens"}
        params = dict(saved_params)
        if provider != "llama.cpp":
            params = {k: v for k, v in params.items() if k in allowed_non_local}

        def _pnum(key, default):
            value = params.get(key, default)
            try:
                return default if value is None or isinstance(value, bool) else float(value)
            except (TypeError, ValueError):
                return default

        temperature = _pnum("temperature", 0.2)
        top_p = _pnum("top_p", 1.0)
        top_k = int(_pnum("top_k", 40))
        min_p = _pnum("min_p", 0.05)
        max_tokens_raw = params.get("max_tokens", None)
        try:
            max_tokens = (
                int(max_tokens_raw)
                if max_tokens_raw is not None and not isinstance(max_tokens_raw, bool)
                else None
            )
        except (TypeError, ValueError):
            max_tokens = None
        # -1/0 means undefined; omit and let the provider/model decide.
        if max_tokens is not None and max_tokens <= 0:
            max_tokens = None

        extra_parameters = dict(params)
        for key in ("temperature", "top_p", "top_k", "min_p", "max_tokens"):
            extra_parameters.pop(key, None)
        extra_parameters["enable_thinking"] = False
        extra_parameters["cache_prompt"] = True
        extra_parameters["stream"] = False

        use_lora = data.get("use_lora")
        use_saved_lora = None
        if use_lora is True:
            use_saved_lora = True
        elif use_lora is False:
            use_saved_lora = False

        request_body = {
            "model": model,
            "messages": messages,
            "temperature": temperature,
            "top_p": top_p,
            "top_k": top_k,
        }
        if min_p is not None:
            request_body["min_p"] = min_p
        if max_tokens is not None:
            request_body["max_tokens"] = max_tokens
        for key, value in extra_parameters.items():
            if value is not None:
                request_body[key] = value
        request_body.update(
            self.service._llama_lora_extra_body(
                provider, model, use_saved_lora=use_saved_lora
            )
        )

        try:
            raw, usage = self.service.chat_completion_with_params(
                provider,
                model,
                messages,
                temperature,
                top_p,
                top_k,
                max_tokens=max_tokens,
                min_p=min_p,
                timeout=300,
                extra_parameters=extra_parameters,
                use_saved_lora=use_saved_lora,
            )
        except ProviderValidationError as error:
            return jsonify({"error": str(error)}), 400
        except (ProviderOfflineError, ProviderCatalogError) as error:
            return jsonify({"error": str(error)}), 502
        except Exception:
            current_app.logger.exception("Auto review failed")
            return jsonify({"error": "Auto review failed."}), 500

        raw_text = raw if isinstance(raw, str) else str(raw or "")
        debug_payload = {
            "provider": provider,
            "model": model,
            "usage": usage,
            "raw_response": raw_text,
        }
        try:
            payload = self._extract_review_payload(raw_text)
        except ValueError as error:
            return (
                jsonify(
                    {
                        "error": str(error),
                        "debug": debug_payload,
                    }
                ),
                502,
            )
        proposed_item = payload.get("proposed_item")
        if isinstance(proposed_item, dict):
            merged = {"request": original_request}
            for key, value in proposed_item.items():
                if key != "request":
                    merged[key] = value
            payload["proposed_item"] = merged
        payload["model"] = model_value
        payload["debug"] = debug_payload
        payload["request_body"] = request_body
        from services.response_guard import scan_text

        payload["response_guard"] = scan_text(raw_text)
        return jsonify(payload)

    def _has_model_answers(self, filename):
        """Return True when a benchmark file contains runnable model answers."""
        try:
            content = self.repository.load(filename)
        except (OSError, json.JSONDecodeError):
            current_app.logger.warning(
                "Skipping unreadable benchmark %s during evaluation scan",
                filename,
            )
            return False
        return has_model_answers(content)

    def evaluate_context(self):
        """Build selection data only for benchmark files that have model answers."""
        benchmark_files = [
            filename
            for filename in self.list_files()
            if self._has_model_answers(filename)
        ]
        return self._catalog_context(
            benchmark_files,
            "evaluate_benchmark-SYSTEM.md",
        )

    def load_content(self, filename):
        """Load one validated JSON document from the prompt directory."""
        if not self.repository.contains(filename):
            abort(404)
        try:
            return self.repository.load(filename)
        except FileNotFoundError:
            abort(404)
        except (OSError, json.JSONDecodeError):
            current_app.logger.exception(
                "Could not load benchmark JSON %s", filename
            )
            abort(500)

    def select(self, filename, page):
        """Display and update organization metadata for a benchmark file."""
        if not self.repository.contains(filename):
            abort(404)

        metadata = self.metadata.metadata(filename) or {
            "category": UNCATEGORIZED,
            "difficulty": "Normal",
            "notes": "",
            "generation_prompt": "",
            "model_name": "",
        }
        categories = category_names()
        errors = []

        if request.method == "POST":
            category_choice = request.form.get("category", UNCATEGORIZED)
            category = category_choice
            if category_choice == "__new__":
                category, error = normalize_new_category(
                    request.form.get("new_category", ""),
                    categories,
                )
                if error:
                    errors.append(error)
            elif category not in {UNCATEGORIZED, *categories}:
                errors.append("Select an available category.")

            difficulty = request.form.get("difficulty", "Normal")
            if difficulty not in DIFFICULTY_LEVELS:
                errors.append("Select a valid difficulty level.")

            notes = request.form.get("notes", "").strip()
            if len(notes) > MAX_NOTES_LENGTH:
                errors.append("Notes must be 2,000 characters or fewer.")

            generation_prompt = request.form.get(
                "generation_prompt", ""
            ).strip()
            if len(generation_prompt) > MAX_GENERATION_PROMPT_LENGTH:
                errors.append(
                    "Generation prompt must be 10,000 characters or fewer."
                )

            model_name = request.form.get("model_name", "").strip()
            if len(model_name) > MAX_MODEL_NAME_LENGTH:
                errors.append("Model name must be 200 characters or fewer.")

            metadata = {
                "category": (
                    "__new__" if category_choice == "__new__" and errors else category
                ),
                "difficulty": difficulty,
                "notes": notes,
                "generation_prompt": generation_prompt,
                "model_name": model_name,
            }
            if not errors:
                self.metadata.metadata(
                    filename,
                    {
                        "category": category,
                        "difficulty": difficulty,
                        "notes": notes,
                        "generation_prompt": generation_prompt,
                        "model_name": model_name,
                    },
                )
                return redirect(
                    url_for(
                        "run_benchmark_select",
                        filename=filename,
                        saved="1",
                    )
                )

        return render_template(
            "benchmark_selected.html",
            page=page,
            filename=filename,
            metadata=metadata,
            categories=categories,
            difficulty_levels=DIFFICULTY_LEVELS,
            errors=errors,
            saved=request.args.get("saved") == "1",
        )

    def process_one(self, filename):
        """Process a single request against the selected model."""
        if not self.repository.contains(filename):
            abort(404)
        data = request.get_json(silent=True) or {}
        model_spec = (data.get("model") or "").strip()
        system_prompt = data.get("system_prompt") or ""
        subcategory = data.get("subcategory") or ""
        request_text = data.get("request") or ""

        try:
            parameters = self._validate_generation_parameters(data)
            extra_parameters = ChatRequestWorkflow.model_parameters(
                data.get("model_params")
            )
        except ValueError as error:
            return jsonify({"error": str(error)}), 400

        if not model_spec or "::" not in model_spec:
            return jsonify({"error": "Model is required."}), 400

        try:
            provider, model = self.service.resolve_online_model(model_spec)
        except ProviderValidationError as error:
            return jsonify({"error": str(error)}), 400
        except ProviderOfflineError as error:
            return jsonify({"error": str(error)}), 503

        prompt = system_prompt.replace("{{subcategory}}", subcategory)

        started = time.monotonic()
        try:
            content = self.service.benchmark_run_completion(
                provider,
                model,
                prompt,
                request_text,
                **parameters,
                extra_parameters=extra_parameters,
            )
        except Exception as error:  # noqa: BLE001
            current_app.logger.exception(
                "Benchmark request failed for provider=%s model=%s",
                provider,
                model,
            )
            return jsonify({"error": str(error)}), 502
        elapsed = int(round(time.monotonic() - started))

        return jsonify(
            {
                "response": content,
                "time": elapsed,
            }
        )

    def save_result(self, filename):
        """Overwrite a benchmark file and its metadata with processed results."""
        if not self.repository.contains(filename):
            abort(404)
        data = request.get_json(silent=True) or {}
        content = data.get("content")
        if not isinstance(content, (dict, list)):
            return jsonify({"error": "Invalid content."}), 400

        try:
            self.repository.save(filename, content)
        except OSError:
            current_app.logger.exception("Could not save benchmark %s", filename)
            return jsonify({"error": "Could not save benchmark results."}), 500

        category = data.get("category", "Uncategorized")
        difficulty = data.get("difficulty", "Normal")
        if difficulty not in DIFFICULTY_LEVELS:
            difficulty = "Normal"
        generation_prompt = data.get("generation_prompt", "")
        system_prompt = data.get("system_prompt", "")
        model_name = data.get("model_name", "")
        create_log = bool(data.get("create_log", False))

        create_category(category)

        if create_log:
            log_text = build_benchmark_log(
                filename, content, system_prompt
            )
            log_filename = Path(filename).stem + ".md"
            try:
                self.repository.save_log(log_filename, log_text)
            except OSError:
                current_app.logger.exception(
                    "Could not save benchmark log for %s", filename
                )
                return jsonify({"error": "Could not save benchmark log."}), 500

        self.metadata.metadata(
            filename,
            {
                "category": category,
                "difficulty": difficulty,
                "notes": "",
                "generation_prompt": generation_prompt,
                "model_name": model_name,
            },
        )

        return jsonify(
            {
                "message": "Benchmark saved.",
                "filename": filename,
                "log_created": create_log,
            }
        )

    def update_response(self, filename):
        """Update a single response value in a benchmark JSON file."""
        if not self.repository.contains(filename):
            abort(404)
        data = request.get_json(silent=True) or {}
        try:
            topic_index = int(data.get("topic_index"))
            request_index = int(data.get("request_index"))
        except (TypeError, ValueError):
            return jsonify({"error": "Invalid indices."}), 400
        new_response = data.get("response")
        if not isinstance(new_response, str):
            return jsonify({"error": "Response must be text."}), 400

        try:
            self.repository.update_response(
                filename,
                topic_index,
                request_index,
                new_response,
            )
        except ValueError as error:
            return jsonify({"error": str(error)}), 400
        except OSError:
            current_app.logger.exception("Could not update benchmark %s", filename)
            return jsonify({"error": "Could not update the response."}), 500
        return jsonify({"message": "Response updated.", "filename": filename})

    def update_item(self, filename):
        """Update editable metadata fields for one benchmark item."""
        if not self.repository.contains(filename):
            abort(404)
        data = request.get_json(silent=True) or {}
        try:
            topic_index = int(data.get("topic_index"))
            request_index = int(data.get("request_index"))
        except (TypeError, ValueError):
            return jsonify({"error": "Invalid indices."}), 400
        updates = data.get("updates")
        if not isinstance(updates, dict):
            return jsonify({"error": "Updates must be an object."}), 400

        try:
            self.repository.update_item(
                filename,
                topic_index,
                request_index,
                updates,
            )
        except ValueError as error:
            return jsonify({"error": str(error)}), 400
        except OSError:
            current_app.logger.exception("Could not update benchmark item %s", filename)
            return jsonify({"error": "Could not update the benchmark item."}), 500
        return jsonify({"message": "Benchmark item updated.", "filename": filename})

    def content(self, filename):
        """Return one benchmark document for the selection-page preview."""
        return jsonify({"filename": filename, "content": self.load_content(filename)})


benchmark_controller = BenchmarkController()
