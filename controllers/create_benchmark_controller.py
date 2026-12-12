"""Page context and category creation for the benchmark creator."""

import ast
import copy
import json
import random
import re
import secrets
import unicodedata
from datetime import datetime
from difflib import SequenceMatcher

from flask import (
    Response,
    current_app,
    jsonify,
    redirect,
    render_template,
    request,
    stream_with_context,
    url_for,
)

from models.benchmark_metadata import BENCHMARK_METADATA
from models.create_benchmark_settings import (
    CREATE_BENCHMARK_DEFAULTS,
    CREATE_BENCHMARK_SETTINGS,
    CREATE_BENCHMARK_TOPICS,
)
from services.benchmark_categories import (
    UNCATEGORIZED,
    category_names,
    create_category,
    normalize_new_category,
)
from services.benchmark_documents import (
    DIFFICULTY_LEVELS,
    BenchmarkRepository,
    read_prompt_template,
)
from services.benchmark_novelty import (
    closest_item,
    intent_similarity,
    looks_like_primary_source_code,
    looks_like_source_code,
    request_fingerprint,
)
from services.chat_requests import ChatRequestWorkflow
from services.model_providers import (
    ModelProviderService,
    ProviderOfflineError,
    ProviderValidationError,
)
from services.response_guard import inspect_model_response


PAIR_GENERATION_ATTEMPTS = 4
SIMILARITY_FALLBACK_ATTEMPTS = 3
SIMILARITY_FALLBACK_CEILING = 0.98
QUESTION_SIMILARITY_CUTOFF = 0.8
DUPLICATE_QUESTION_ERROR = (
    "The question repeats or closely paraphrases an earlier question for "
    "this topic. Create a genuinely different task."
)
MISSING_ARTIFACT_ERROR = (
    "The question refers to code or an expression but does not include it."
)
BENCHMARK_PAIR_FIELDS = (
    "request",
    "response",
    "answer_type",
    "accepted_answers",
    "numeric_tolerance",
    "key_points",
)
ANSWER_TYPES = ("open", "exact", "numeric", "code")
ANSWER_TYPE_PROMPT_FILES = {
    answer_type: f"create_benchmark-SYSTEM-{answer_type}.md"
    for answer_type in ANSWER_TYPES
}
PAIR_REPAIR_POLICIES = {
    "exact": "schema_focused",
    "numeric": "numeric_targeted",
    "open": "schema_focused",
    "code": "global_novelty",
}
VARIATION_TARGETS = {
    "numeric": (
        "Use a fully specified calculation with concrete input values.",
        "Use an estimated quantity with explicit units and assumptions.",
        "Use the numeric output of a complete expression or code snippet.",
        "Use a count, size, rate, or probability with all required context.",
    ),
    "exact": (
        "Ask for one determinate identifier, term, exception, or API name.",
        "Ask for the exact output of a complete example in the question.",
        "Use a concrete classification or boolean result for a specified case.",
        "Ask for one exact formula or symbolic result needing no explanation.",
    ),
    "open": (
        "Ask for a focused explanation of a mechanism or cause.",
        "Ask for a comparison of trade-offs in a specific scenario.",
        "Ask for analysis of a concrete situation and its consequences.",
        "Ask for a concise design justification including limitations.",
    ),
    "code": (
        "Request a data transformation with explicit input and output rules.",
        "Request validation or parsing with defined error behavior.",
        "Request an algorithm with concrete constraints and edge cases.",
        "Request stateful behavior or composition of reusable components.",
    ),
}


class BenchmarkGenerationError(Exception):
    """Raised when a model cannot deliver a benchmark JSON document."""

    def __init__(self, message, status=502):
        super().__init__(message)
        self.status = status


class CreateBenchmarkController:
    """Provide model choices and category creation for the creator."""

    def __init__(
        self,
        service=None,
        repository=None,
        metadata_repository=None,
        settings_repository=None,
        topics_repository=None,
    ):
        self.service = service or ModelProviderService()
        self.repository = repository or BenchmarkRepository()
        self.metadata = metadata_repository or BENCHMARK_METADATA
        self.settings = settings_repository or CREATE_BENCHMARK_SETTINGS
        self.topics = topics_repository or CREATE_BENCHMARK_TOPICS

    def context(self):
        """Return selector options and the current category selection."""
        categories = category_names()
        selected_category = request.args.get("category", UNCATEGORIZED)
        if selected_category not in {UNCATEGORIZED, *categories}:
            selected_category = UNCATEGORIZED

        created_category = request.args.get("created")
        if created_category not in categories:
            created_category = None

        active_models = self.service.active_models()
        saved_model = self.service.model_selector_model(
            "create_benchmark",
            active_models,
        )

        return {
            "active_models": active_models,
            "saved_model": saved_model,
            "benchmark_settings": self.settings.get(),
            "categories": categories,
            "selected_category": selected_category,
            "created_category": created_category,
            "difficulty_levels": DIFFICULTY_LEVELS,
            "system_prompt_template": read_prompt_template(
                "create_benchmark-SYSTEM.md"
            ),
            "user_prompt_template": read_prompt_template(
                "create_benchmark-USER.md"
            ),
            "new_category": "",
            "errors": [],
        }

    def save_model_selection(self):
        """Persist the benchmark creator's optional active-model selection."""
        data = request.get_json(silent=True) or {}
        try:
            model = self.service.save_model_selector_model(
                "create_benchmark",
                data.get("model"),
            )
        except ProviderValidationError as error:
            return jsonify({"error": str(error)}), 400
        return jsonify({"model": model})

    def save_settings(self):
        """Persist settings used only by benchmark JSON creation."""
        data = request.get_json(silent=True) or {}
        try:
            saved = {
                **self._validate_parameters(data),
                "similarity_cutoff": self._validate_similarity_cutoff(data),
                **self._validate_variation_ranges(data),
                "more_variants": bool(data.get("more_variants", False)),
                "create_log": bool(data.get("create_log", False)),
            }
            saved = self.settings.save(saved)
        except ValueError as error:
            return jsonify({"error": str(error)}), 400
        return jsonify({"settings": saved})

    def saved_topics(self):
        """Return the latest topic rows saved for one category."""
        category = (request.args.get("category") or "").strip()
        if not category:
            return jsonify({"error": "Category is required."}), 400
        if category.casefold() == UNCATEGORIZED.casefold():
            return jsonify({"saved": False, "topics": []})
        topics = self.topics.get(category)
        return jsonify({"saved": topics is not None, "topics": topics or []})

    def save_category(self, page):
        """Create a category from the creator form and return to the page."""
        categories = category_names()
        choice = request.form.get("category", UNCATEGORIZED)
        new_category = request.form.get("new_category", "")

        if choice == "__new__":
            category, error = normalize_new_category(new_category, categories)
            if not error and category.casefold() == UNCATEGORIZED.casefold():
                error = "Choose a different name for the new category."
            if not error:
                category = create_category(category)
                return redirect(
                    url_for(
                        "create_benchmark",
                        category=category,
                        created=category,
                    )
                )
            context = self.context()
            context.update(
                {
                    "page": page,
                    "errors": [error],
                    "selected_category": "__new__",
                    "new_category": new_category,
                }
            )
            return render_template("create_benchmark.html", **context)

        if choice not in {UNCATEGORIZED, *categories}:
            context = self.context()
            context.update(
                {
                    "page": page,
                    "errors": ["Select an available category."],
                }
            )
            return render_template("create_benchmark.html", **context)

        return redirect(url_for("create_benchmark", category=choice))

    @classmethod
    def _unwrap_json_container(cls, value, depth=0):
        """Unwrap one-item containers and JSON encoded as a string."""
        if depth >= 3:
            return value
        if isinstance(value, str):
            try:
                decoded = json.loads(value.strip())
            except (json.JSONDecodeError, TypeError, ValueError):
                return value
            if decoded == value:
                return value
            return cls._unwrap_json_container(decoded, depth + 1)
        if isinstance(value, list) and len(value) == 1:
            return cls._unwrap_json_container(value[0], depth + 1)
        if isinstance(value, dict) and len(value) == 1:
            if set(value) & set(BENCHMARK_PAIR_FIELDS):
                return value
            nested = cls._unwrap_json_container(
                next(iter(value.values())),
                depth + 1,
            )
            if isinstance(nested, dict) and (
                set(nested) & set(BENCHMARK_PAIR_FIELDS)
            ):
                return nested
        return value

    @staticmethod
    def _repair_json_punctuation(value):
        """Repair conservative comma mistakes around known JSON fields."""
        fields = "|".join(re.escape(field) for field in BENCHMARK_PAIR_FIELDS)
        repaired = re.sub(
            rf"([}}\]])([ \t]*\r?\n[ \t]*)(?=\"(?:{fields})\"\s*:)",
            r"\1,\2",
            str(value or ""),
        )
        repaired = re.sub(r",(\s*[}\]])", r"\1", repaired)
        return repaired

    @classmethod
    def _decode_json_candidate(cls, value):
        """Decode exact JSON, then one conservatively repaired variant."""
        candidate = str(value or "").strip()
        variants = [candidate]
        repaired = cls._repair_json_punctuation(candidate)
        if repaired != candidate:
            variants.append(repaired)
        for variant in variants:
            try:
                return cls._unwrap_json_container(json.loads(variant))
            except (json.JSONDecodeError, TypeError, ValueError):
                continue
        return None

    @classmethod
    def _extract_json(cls, text):
        """Return the benchmark JSON value found in a model response."""
        if not text:
            return None
        text = text.strip()
        decoded = cls._decode_json_candidate(text)
        if decoded is not None:
            return decoded
        for match in re.finditer(
            r"```(?:json)?\s*(.*?)```",
            text,
            re.DOTALL | re.IGNORECASE,
        ):
            decoded = cls._decode_json_candidate(match.group(1))
            if decoded is not None:
                return decoded

        structural_positions = [
            index for index, char in enumerate(text) if char in "[{"
        ]
        first_position = (
            structural_positions[0] if structural_positions else None
        )
        for index in structural_positions:
            try:
                value, _end = json.JSONDecoder().raw_decode(text[index:])
            except (json.JSONDecodeError, ValueError):
                continue
            value = cls._unwrap_json_container(value)
            if isinstance(value, dict) and (
                set(value) & set(BENCHMARK_PAIR_FIELDS)
            ):
                return value
            if index == first_position and isinstance(value, list):
                return value
        return None

    @staticmethod
    def _sanitize_filename_part(value):
        """Make a string safe for use in a filename."""
        value = (value or "").strip()
        value = value.replace("/", "_").replace("\\\\", "_")
        value = re.sub(r"[^\w\-. ]+", "", value)
        value = re.sub(r"\s+", "_", value)
        return value or "benchmark"

    @staticmethod
    def _validate_parameters(parameters):
        """Validate the creator's allowlisted sampling parameters."""
        ranges = {
            "temperature": (0, 2),
            "top_p": (0, 1),
            "top_k": (0, 200),
            "min_p": (0, 1),
        }
        cleaned = {}
        for name, (minimum, maximum) in ranges.items():
            value = parameters.get(name)
            if value in (None, ""):
                cleaned[name] = None
                continue
            converter = int if name == "top_k" else float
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

    @staticmethod
    def _validate_similarity_cutoff(data):
        """Return a valid difflib cutoff for duplicate-question retries."""
        value = data.get("similarity_cutoff", QUESTION_SIMILARITY_CUTOFF)
        if value in (None, ""):
            value = QUESTION_SIMILARITY_CUTOFF
        try:
            value = float(value)
        except (TypeError, ValueError) as error:
            raise ValueError("Similarity cutoff must be a valid number.") from error
        if value < 0.1 or value > 1:
            raise ValueError("Similarity cutoff must be between 0.1 and 1.")
        return value

    @staticmethod
    def _validate_variation_ranges(data):
        """Return validated absolute ranges for varied sampling parameters."""
        definitions = {
            "temperature": (float, 0, 2),
            "top_p": (float, 0, 1),
            "top_k": (int, 0, 200),
            "min_p": (float, 0, 1),
        }
        cleaned = {}
        for name, (converter, allowed_minimum, allowed_maximum) in definitions.items():
            values = []
            for boundary in ("min", "max"):
                field = f"variation_{name}_{boundary}"
                value = data.get(field, CREATE_BENCHMARK_DEFAULTS[field])
                try:
                    value = converter(value)
                except (TypeError, ValueError) as error:
                    raise ValueError(
                        f"{name.replace('_', ' ').title()} {boundary} must be "
                        "a valid number."
                    ) from error
                if value < allowed_minimum or value > allowed_maximum:
                    raise ValueError(
                        f"{name.replace('_', ' ').title()} {boundary} must be "
                        f"between {allowed_minimum} and {allowed_maximum}."
                    )
                cleaned[field] = value
                values.append(value)
            if values[0] > values[1]:
                raise ValueError(
                    f"{name.replace('_', ' ').title()} minimum cannot exceed "
                    "its maximum."
                )
        return cleaned

    @staticmethod
    def _render_pair_prompt(
        template,
        category,
        difficulty,
        topic,
        selected_answer_type="exact",
        allow_key_points=False,
        previous_question=None,
        variation_target=None,
    ):
        """Render the user prompt for one model-generated benchmark pair."""
        template = (
            template.replace(
                "`{{desired_answer_types}}`",
                "{{desired_answer_types}}",
            )
            .replace(
                "`{{desired_key_points}}`",
                "{{desired_key_points}}",
            )
        )
        if selected_answer_type == "code":
            key_points_instruction = (
                "Use concise, independently testable functional requirements "
                "in `key_points`."
            )
        elif selected_answer_type == "open" and allow_key_points:
            key_points_instruction = (
                "Detailed long-form content may populate `key_points` when "
                "useful, but it is optional."
            )
        else:
            key_points_instruction = "Set `key_points` to an empty list."

        previous_question_instruction = ""
        if previous_question:
            quoted_question = json.dumps(
                str(previous_question),
                ensure_ascii=False,
            )
            previous_question_instruction = (
                f"The previous question was: {quoted_question}. Create one "
                "genuinely different question-answer pair now for this topic."
            )

        json_instruction = "Return only the six-field JSON object."
        has_variation_placeholder = "{{variation_target}}" in template
        rendered = (
            template.replace("{{category}}", category)
            .replace("{{difficulty_level}}", difficulty)
            .replace("{{user_topics}}", topic)
            .replace(
                "{{desired_answer_types}}",
                f"`{selected_answer_type}`",
            )
            .replace("{{selected_answer_type}}", selected_answer_type)
            .replace("{{desired_key_points}}", key_points_instruction)
            .replace("{{previous_question}}", previous_question_instruction)
            .replace("{{previous_questions}}", "")
            .replace("{{variation_target}}", str(variation_target or ""))
        )
        if variation_target and not has_variation_placeholder:
            rendered = f"{rendered.rstrip()}\n\n{variation_target}"
        rendered = rendered.replace(json_instruction, "").strip()
        return f"{rendered}\n\n{json_instruction}"

    @staticmethod
    def _render_system_prompt(template, selected_answer_type, type_policy):
        """Combine the editable common prompt with one answer-type policy."""
        common = str(template or "").replace(
            "{{selected_answer_type}}",
            selected_answer_type,
        ).rstrip()
        policy = str(type_policy or "").strip()
        return f"{common}\n\n{policy}".strip()

    @staticmethod
    def _answer_type_schedule(answer_types, count):
        """Return randomized cycles containing every enabled answer type."""
        schedule = []
        randomizer = random.SystemRandom()
        while len(schedule) < count:
            cycle = list(answer_types)
            randomizer.shuffle(cycle)
            schedule.extend(cycle[:count - len(schedule)])
        return schedule

    @staticmethod
    def _variation_target_schedule(type_schedule, randomizer=None):
        """Return rotating, locally selected task-shape cues by answer type."""
        randomizer = randomizer or random.SystemRandom()
        pools = {}
        positions = {}
        schedule = []
        for answer_type in type_schedule:
            if answer_type not in pools or positions[answer_type] >= len(
                pools[answer_type]
            ):
                pool = list(VARIATION_TARGETS[answer_type])
                randomizer.shuffle(pool)
                pools[answer_type] = pool
                positions[answer_type] = 0
            schedule.append(pools[answer_type][positions[answer_type]])
            positions[answer_type] += 1
        return schedule

    @staticmethod
    def _varied_generation_parameters(
        parameters,
        variation_ranges=None,
        randomizer=None,
    ):
        """Sample absolute configured ranges without changing saved values."""
        varied = dict(parameters)
        randomizer = randomizer or random.SystemRandom()
        ranges = variation_ranges or {
            name: CREATE_BENCHMARK_DEFAULTS[name]
            for name in CREATE_BENCHMARK_DEFAULTS
            if name.startswith("variation_")
        }
        for name in ("temperature", "top_p", "min_p"):
            minimum = float(ranges[f"variation_{name}_min"])
            maximum = float(ranges[f"variation_{name}_max"])
            varied[name] = round(randomizer.uniform(minimum, maximum), 4)
        varied["top_k"] = randomizer.randint(
            int(ranges["variation_top_k_min"]),
            int(ranges["variation_top_k_max"]),
        )
        return varied

    @staticmethod
    def _normalize_question(value):
        """Normalize a question for deterministic near-duplicate checks."""
        value = unicodedata.normalize("NFKC", str(value or "")).casefold()
        return " ".join(re.findall(r"\w+", value, flags=re.UNICODE))

    @classmethod
    def _question_repeats(
        cls,
        candidate,
        previous_requests,
        similarity_cutoff=QUESTION_SIMILARITY_CUTOFF,
    ):
        """Return whether a question repeats or closely paraphrases one before it."""
        return (
            cls._matching_previous_question(
                candidate,
                previous_requests,
                similarity_cutoff,
            )
            is not None
        )

    @classmethod
    def _matching_previous_question(
        cls,
        candidate,
        previous_requests,
        similarity_cutoff=QUESTION_SIMILARITY_CUTOFF,
    ):
        """Return the closest prior question when it crosses duplicate limits."""
        question, _similarity = cls._closest_previous_question(
            candidate,
            previous_requests,
            similarity_cutoff,
        )
        return question

    @classmethod
    def _closest_previous_question(
        cls,
        candidate,
        previous_requests,
        similarity_cutoff=QUESTION_SIMILARITY_CUTOFF,
    ):
        """Return the highest-similarity prior question and its ratio."""
        candidate_normalized = cls._normalize_question(candidate)
        if not candidate_normalized:
            return None, None
        closest_match = None
        closest_similarity = -1.0
        for previous in previous_requests or []:
            previous_normalized = cls._normalize_question(previous)
            if not previous_normalized:
                continue
            sequence_similarity = SequenceMatcher(
                None,
                candidate_normalized,
                previous_normalized,
            ).ratio()
            if sequence_similarity >= similarity_cutoff:
                if sequence_similarity >= closest_similarity:
                    closest_match = previous
                    closest_similarity = sequence_similarity
        if closest_match is None:
            return None, None
        return closest_match, closest_similarity

    @staticmethod
    def _closest_previous_item(
        candidate,
        previous_items,
        similarity_cutoff=QUESTION_SIMILARITY_CUTOFF,
    ):
        """Return the closest prior item when composite similarity is high."""
        previous, profile = closest_item(candidate, previous_items)
        if (
            previous is None
            or profile is None
            or profile["score"] < similarity_cutoff
        ):
            return None, None
        return previous, profile

    @staticmethod
    def _matching_exact_request(candidate, previous_items):
        """Return the latest prior item with the same request fingerprint."""
        if not isinstance(candidate, dict):
            return None
        fingerprint = request_fingerprint(candidate.get("request"))
        if not fingerprint:
            return None
        for previous in reversed(previous_items or []):
            if not isinstance(previous, dict):
                continue
            if request_fingerprint(previous.get("request")) == fingerprint:
                return previous
        return None

    @staticmethod
    def _closest_previous_request(
        candidate,
        previous_items,
        similarity_cutoff=QUESTION_SIMILARITY_CUTOFF,
    ):
        """Return the closest prior item using independently supported intent."""
        if not isinstance(candidate, dict):
            return None, None
        closest = None
        closest_profile = None
        for previous in previous_items or []:
            if not isinstance(previous, dict):
                continue
            profile = intent_similarity(
                candidate.get("request"),
                previous.get("request"),
            )
            if (
                closest_profile is None
                or profile["score"] >= closest_profile["score"]
            ):
                closest = previous
                closest_profile = profile
        if (
            closest is None
            or closest_profile is None
            or closest_profile["score"] < similarity_cutoff
        ):
            return None, None
        return closest, closest_profile

    @classmethod
    def _apply_reference_code_type(cls, value):
        """Force source-code references to use the code answer type."""
        if not isinstance(value, dict):
            return None
        response = cls._strip_code_fence(value.get("response"))
        if not looks_like_primary_source_code(response):
            return None
        value["response"] = response
        original = value.get("answer_type")
        value["answer_type"] = "code"
        value["numeric_tolerance"] = None
        return original if original != "code" else None

    @staticmethod
    def _strip_code_fence(value):
        """Remove one Markdown fence surrounding an otherwise raw code value."""
        text = str(value or "").strip()
        match = re.fullmatch(
            r"```[^\n`]*\n?(.*?)\n?```",
            text,
            flags=re.DOTALL,
        )
        return match.group(1).strip() if match else text

    @staticmethod
    def _clean_model_key(value):
        """Remove common Markdown decoration from a model-produced JSON key."""
        key = str(value or "").strip().strip("`").strip()
        key = re.sub(r"^[-*\u2022]\s*", "", key)
        return key.strip().strip("`").strip()

    @classmethod
    def _repair_pair_payload(cls, value):
        """Apply deterministic schema repairs without inventing content."""
        if not isinstance(value, dict):
            return []
        repairs = []

        cleaned_items = []
        cleaned_keys = set()
        keys_changed = False
        for key, item in value.items():
            cleaned_key = cls._clean_model_key(key)
            if not cleaned_key or cleaned_key in cleaned_keys:
                return repairs
            cleaned_keys.add(cleaned_key)
            cleaned_items.append((cleaned_key, item))
            keys_changed = keys_changed or cleaned_key != key
        if keys_changed:
            value.clear()
            value.update(cleaned_items)
            repairs.append("normalized decorated field names")

        answer_type = value.get("answer_type")
        if isinstance(answer_type, str):
            normalized_type = answer_type.strip().strip("`\"'").casefold()
            if normalized_type in ANSWER_TYPES and normalized_type != answer_type:
                value["answer_type"] = normalized_type
                repairs.append("normalized answer_type")

        response = value.get("response")
        if isinstance(response, (int, float)) and not isinstance(response, bool):
            value["response"] = str(response)
            repairs.append("converted scalar response to string")

        for field in ("accepted_answers", "key_points"):
            field_value = value.get(field)
            if field_value is None:
                value[field] = []
                repairs.append(f"converted null {field} to a list")
            elif isinstance(field_value, str):
                stripped = field_value.strip()
                value[field] = [stripped] if stripped else []
                repairs.append(f"converted string {field} to a list")

        tolerance = value.get("numeric_tolerance")
        if isinstance(tolerance, str):
            stripped = tolerance.strip().casefold()
            if stripped in {"", "none", "null"}:
                value["numeric_tolerance"] = None
                repairs.append("converted null numeric_tolerance string")
            else:
                try:
                    value["numeric_tolerance"] = float(stripped)
                except ValueError:
                    pass
                else:
                    repairs.append("converted numeric_tolerance to a number")
        if (
            value.get("answer_type") == "numeric"
            and value.get("numeric_tolerance") is None
            and re.search(
                r"(?<!\w)[+-]?(?:\d+(?:[.,]\d+)?|\.\d+)",
                str(value.get("response") or ""),
            )
        ):
            value["numeric_tolerance"] = 0
            repairs.append("added exact numeric tolerance")
        return repairs

    @classmethod
    def _promote_missing_response(cls, value):
        """Use a valid alternative when a model omits the primary response."""
        if not isinstance(value, dict) or str(value.get("response") or "").strip():
            return False
        accepted = value.get("accepted_answers")
        if not isinstance(accepted, list) or any(
            not isinstance(answer, str) for answer in accepted
        ):
            return False

        answer_type = str(value.get("answer_type") or "").casefold()
        candidates = []
        for index, answer in enumerate(accepted):
            cleaned = cls._strip_code_fence(answer)
            if not cleaned:
                continue
            if answer_type == "code" and not looks_like_primary_source_code(
                cleaned
            ):
                continue
            if answer_type == "numeric" and not re.search(
                r"(?<!\w)[+-]?(?:\d+(?:[.,]\d+)?|\.\d+)",
                cleaned,
            ):
                continue
            candidates.append((index, cleaned))

        if not candidates:
            return False
        selected_index, response = candidates[0]
        value["response"] = response
        value["accepted_answers"] = [
            answer
            for index, answer in enumerate(accepted)
            if index != selected_index
        ]
        return True

    @classmethod
    def _promote_invalid_typed_response(cls, value, topic=None):
        """Replace an invalid numeric or code response with a valid alternative."""
        if not isinstance(value, dict):
            return False
        answer_type = value.get("answer_type")
        if answer_type not in {"numeric", "code"}:
            return False
        response = cls._strip_code_fence(value.get("response"))

        def is_valid(candidate):
            if answer_type == "numeric":
                return bool(
                    re.search(
                        r"(?<!\w)[+-]?(?:\d+(?:[.,]\d+)?|\.\d+)",
                        candidate,
                    )
                )
            if not looks_like_primary_source_code(candidate):
                return False
            if str(topic or "").strip().casefold() != "python":
                return True
            try:
                ast.parse(candidate)
            except (SyntaxError, ValueError):
                return False
            return True

        if response and is_valid(response):
            return False
        accepted = value.get("accepted_answers")
        if not isinstance(accepted, list) or any(
            not isinstance(answer, str) for answer in accepted
        ):
            return False
        for index, answer in enumerate(accepted):
            cleaned = cls._strip_code_fence(answer)
            if not cleaned or not is_valid(cleaned):
                continue
            value["response"] = cleaned
            value["accepted_answers"] = [
                alternative
                for position, alternative in enumerate(accepted)
                if position != index
            ]
            return True
        return False

    @classmethod
    def _normalize_code_payload(cls, value, topic=None):
        """Store code references as raw source and discard prose alternatives."""
        if not isinstance(value, dict) or value.get("answer_type") != "code":
            return
        value["response"] = cls._strip_code_fence(value.get("response"))
        accepted = value.get("accepted_answers")
        if not isinstance(accepted, list) or any(
            not isinstance(answer, str) for answer in accepted
        ):
            return
        normalized = []
        for answer in accepted:
            cleaned = cls._strip_code_fence(answer)
            if not cleaned or not looks_like_primary_source_code(cleaned):
                continue
            if str(topic or "").strip().casefold() == "python":
                try:
                    ast.parse(cleaned)
                except (SyntaxError, ValueError):
                    continue
            normalized.append(cleaned)
        value["accepted_answers"] = normalized

    @staticmethod
    def _answer_identity(value):
        """Return a stable identity while preserving meaningful punctuation."""
        normalized = unicodedata.normalize("NFKC", str(value or ""))
        return " ".join(normalized.split())

    @classmethod
    def _normalize_accepted_answers(cls, value):
        """Remove empty, repeated, and response-equivalent alternatives."""
        if not isinstance(value, dict):
            return
        accepted = value.get("accepted_answers")
        if not isinstance(accepted, list):
            return
        if any(not isinstance(answer, str) for answer in accepted):
            return
        seen = {cls._answer_identity(value.get("response"))}
        normalized = []
        for answer in accepted:
            cleaned = str(answer or "").strip()
            identity = cls._answer_identity(cleaned)
            if not identity or identity in seen:
                continue
            seen.add(identity)
            normalized.append(cleaned)
        value["accepted_answers"] = normalized

    @staticmethod
    def _validate_desired_answers(data):
        """Validate answer-type and long-form restrictions from the creator."""
        raw_types = data.get("desired_answer_types", list(ANSWER_TYPES))
        if not isinstance(raw_types, list):
            raise ValueError("Desired answer types must be a list.")
        answer_types = []
        for value in raw_types:
            answer_type = str(value).strip().casefold()
            if answer_type not in ANSWER_TYPES:
                raise ValueError("Desired answer type is invalid.")
            if answer_type not in answer_types:
                answer_types.append(answer_type)
        if not answer_types:
            raise ValueError("Select at least one desired answer type.")

        allow_key_points = data.get("allow_key_points", False)
        if not isinstance(allow_key_points, bool):
            raise ValueError("Long-form answer setting is invalid.")
        if allow_key_points and "open" not in answer_types:
            raise ValueError(
                "Detailed long-form answers require the open answer type."
            )
        return answer_types, allow_key_points

    @staticmethod
    def _pair_target(topic):
        """Return the validated pair count, including the form default."""
        raw = topic.get("pairs")
        return 5 if raw is None or str(raw).strip() == "" else int(raw)

    @staticmethod
    def _is_benchmark_pair(value):
        """Return whether model output has the required pair-object shape."""
        return (
            isinstance(value, dict)
            and set(value) == set(BENCHMARK_PAIR_FIELDS)
        )

    @staticmethod
    def _pair_shape_error(value):
        """Describe the model's structural mistake for the retry prompt."""
        if value is None:
            return "The response was not valid JSON."
        if isinstance(value, list):
            return "The response was a JSON array instead of one JSON object."
        if not isinstance(value, dict):
            return "The response was not a JSON object."

        required = set(BENCHMARK_PAIR_FIELDS)
        actual = set(value)
        details = []
        missing = sorted(required - actual)
        extra = sorted(actual - required)
        if missing:
            details.append(f"missing keys: {', '.join(missing)}")
        if extra:
            details.append(f"extra keys: {', '.join(extra)}")
        return "The JSON object had " + "; ".join(details) + "."

    @staticmethod
    def _request_contains_code(value):
        """Return whether a question includes the code it asks about."""
        text = str(value or "")
        if re.search(r"```[^`]+```", text, flags=re.DOTALL):
            return True
        inline_fragments = re.findall(r"`([^`\n]+)`", text)
        if any(
            re.search(
                r"(?:\b(?:print|return|len|sum|min|max|range)\s*\(|"
                r"[+*/%]|-{1,2}|==|!=|<=|>=|\[[^\]]*\]|\([^)]*\))",
                fragment,
            )
            for fragment in inline_fragments
        ):
            return True
        lines = text.splitlines()
        return len(lines) > 1 and looks_like_source_code(
            "\n".join(lines[1:])
        )

    @staticmethod
    def _has_concrete_numeric_input(value):
        """Return whether a calculation request supplies an actual input value."""
        text = unicodedata.normalize("NFKC", str(value or "")).casefold()
        text = re.sub(
            r"(?:\bfor example\b|\be\.g\.).*?"
            r"(?:(?<!\d)[.!?]|[.!?](?!\d)|$)",
            " ",
            text,
            flags=re.DOTALL,
        )
        text = re.sub(
            r"\b(?:less than|below|under|at most|up to|maximum(?: of)?|"
            r"minimum(?: of)?|no more than|not exceed(?:ing)?|"
            r"(?:does|will) not exceed)\s*"
            r"[+-]?(?:\d+(?:[.,]\d+)?|\.\d+)",
            " ",
            text,
        )
        text = re.sub(
            r"\b(?:tolerance|relative error|precision)\s*"
            r"(?:of|=|:)?\s*[+-]?(?:\d+(?:[.,]\d+)?|\.\d+)",
            " ",
            text,
        )
        text = re.sub(
            r"\b(?:contains?|containing|has|with)\s+(?:exactly\s+)?"
            r"\d+\s+(?:integers?|numbers?|elements?|items?|values?)\b|"
            r"\b(?:list|array|collection|sequence)\s+of\s+"
            r"(?:exactly\s+)?\d+\s+"
            r"(?:integers?|numbers?|elements?|items?|values?)\b|"
            r"\bexactly\s+\d+\s+"
            r"(?:integers?|numbers?|elements?|items?|values?)\b",
            " ",
            text,
        )
        text = re.sub(
            r"\b(?:use\s+(?:the\s+value\s+of\s+)?pi\s+as|"
            r"pi\s+(?:is|=))\s*[+-]?(?:\d+(?:[.,]\d+)?|\.\d+)",
            " ",
            text,
        )
        text = re.sub(
            r"\brounded\s+to\s+(?:\w+|\d+)\s+decimal\s+places?",
            " ",
            text,
        )
        text = re.sub(
            r"\breturn(?:ing|s)?\s+[+-]?(?:\d+(?:[.,]\d+)?|\.\d+)",
            " ",
            text,
        )
        return bool(
            re.search(
                r"(?<!\w)[+-]?(?:\d+(?:[.,]\d+)?|\.\d+)",
                text,
            )
        )

    @classmethod
    def _pair_content_error(cls, value, topic=None):
        """Return a retry reason for type-incompatible question content."""
        question = str(value.get("request") or "").strip()
        response = str(value.get("response") or "").strip()
        answer_type = str(value.get("answer_type") or "").casefold()
        normalized_question = " ".join(question.casefold().split())

        referenced_artifact = bool(
            re.search(
                r"\b(?:following|below|given|this)\b.*"
                r"\b(?:code|expression|program|snippet)\b|"
                r"\b(?:code|expression|program|snippet)\b.*"
                r"\b(?:following|below|given|this)\b",
                normalized_question,
            )
        )
        references_code = referenced_artifact
        if references_code and not cls._request_contains_code(question):
            return MISSING_ARTIFACT_ERROR

        implementation_request = bool(
            re.search(
                r"\b(?:write|implement|create|define|develop)\b.*"
                r"\b(?:class|code|decorator|function|method|program)\b",
                normalized_question,
            )
        )
        if answer_type == "exact" and implementation_request:
            return (
                "An exact question must request one determinate short answer, "
                "not a source-code implementation."
            )
        if answer_type == "numeric":
            if not re.search(
                r"(?<!\w)[+-]?(?:\d+(?:[.,]\d+)?|\.\d+)",
                response,
            ):
                return "A numeric response must contain a numeric value."
            has_concrete_input = cls._has_concrete_numeric_input(question)
            if implementation_request and not has_concrete_input:
                return (
                    "A numeric implementation question must include concrete "
                    "input values for one determinate result."
                )
        if (
            answer_type == "code"
            and not looks_like_primary_source_code(response)
        ):
            return (
                "A code response must primarily contain executable source "
                "code, not explanatory prose."
            )
        if (
            answer_type == "code"
            and str(topic or "").strip().casefold() == "python"
        ):
            try:
                ast.parse(response)
            except (SyntaxError, ValueError):
                return "A Python code response must be syntactically valid."
        return None

    @classmethod
    def _pair_validation_error(
        cls,
        value,
        desired_answer_types,
        allow_key_points,
        previous_items=None,
        similarity_cutoff=QUESTION_SIMILARITY_CUTOFF,
        all_previous_items=None,
        topic=None,
    ):
        """Return a retry reason when output violates the selected restrictions."""
        if not cls._is_benchmark_pair(value):
            return cls._pair_shape_error(value)

        if (
            not isinstance(value.get("request"), str)
            or not value["request"].strip()
        ):
            return "request must be a non-empty string."
        if (
            not isinstance(value.get("response"), str)
            or not value["response"].strip()
        ):
            return "response must be a non-empty string."
        accepted_answers = value.get("accepted_answers")
        if not isinstance(accepted_answers, list) or any(
            not isinstance(answer, str) for answer in accepted_answers
        ):
            return "accepted_answers must be an array of strings."
        key_points = value.get("key_points")
        if not isinstance(key_points, list) or any(
            not isinstance(key_point, str) for key_point in key_points
        ):
            return "key_points must be an array of strings."

        answer_type = value.get("answer_type")
        reference_is_code = looks_like_primary_source_code(
            value.get("response")
        )
        code_override = answer_type == "code" and reference_is_code
        if answer_type not in desired_answer_types and not code_override:
            allowed = ", ".join(desired_answer_types)
            return f"The answer_type must be one of: {allowed}."

        tolerance = value.get("numeric_tolerance")
        if answer_type == "numeric":
            if (
                isinstance(tolerance, bool)
                or not isinstance(tolerance, (int, float))
                or not 0 <= tolerance <= 0.05
            ):
                return (
                    "numeric_tolerance must be a number from 0 to 0.05 "
                    "for numeric answers."
                )
        elif tolerance is not None:
            return "numeric_tolerance must be null unless answer_type is numeric."

        if answer_type not in {"open", "code"} and key_points != []:
            return (
                "key_points must be an empty list unless answer_type is "
                "open or code."
            )
        if answer_type == "open" and not allow_key_points and key_points != []:
            return (
                "key_points must be an empty list because long-form answers "
                "are disabled."
            )
        content_error = cls._pair_content_error(value, topic)
        if content_error is not None:
            return content_error
        if cls._matching_exact_request(value, all_previous_items or []):
            return DUPLICATE_QUESTION_ERROR
        previous_request, _request_profile = cls._closest_previous_request(
            value,
            all_previous_items or [],
            similarity_cutoff,
        )
        if previous_request is not None:
            return DUPLICATE_QUESTION_ERROR
        previous_item, _profile = cls._closest_previous_item(
            value,
            previous_items or [],
            similarity_cutoff,
        )
        if previous_item is not None:
            return DUPLICATE_QUESTION_ERROR
        return None

    @staticmethod
    def _repair_pair_prompt(
        base_prompt,
        attempt,
        failure,
        selected_answer_type="exact",
        allow_key_points=False,
    ):
        """Add a compact structural correction after an invalid response."""
        json_instruction = "Return only the six-field JSON object."
        base_prompt = base_prompt.replace(json_instruction, "").rstrip()
        tolerance = "0.01" if selected_answer_type == "numeric" else "null"
        key_points = (
            '["required claim"]'
            if selected_answer_type == "open" and allow_key_points
            else "[]"
        )
        schema = (
            '{"request":"...","response":"...","answer_type":"'
            f'{selected_answer_type}",'
            f'"accepted_answers":[],"numeric_tolerance":{tolerance},'
            f'"key_points":{key_points}}}'
        )
        policy = PAIR_REPAIR_POLICIES[selected_answer_type]
        if policy == "numeric_targeted":
            if failure == DUPLICATE_QUESTION_ERROR:
                label = "NOVELTY RETRY"
                guidance = (
                    "Choose a different calculation family and central concept. "
                    "Change the quantities, units, concrete inputs, operation, "
                    "and scenario."
                )
            else:
                label = "TYPE CORRECTION"
                guidance = (
                    "Produce one self-contained calculation with concrete actual "
                    "inputs. Store the numeric answer as a string, use tolerance "
                    "0 for exact results or 0.001 to 0.05 otherwise, and do "
                    "not substitute an example or upper "
                    "bound for an input."
                )
            return (
                f"{base_prompt}\n\n{label} (attempt {attempt}/"
                f"{PAIR_GENERATION_ATTEMPTS}): {failure} {guidance} Keep the "
                "required answer type. Return exactly this six-field shape: "
                f"{schema}\n\n{json_instruction}"
            )
        if policy == "global_novelty" and failure == DUPLICATE_QUESTION_ERROR:
            return (
                f"{base_prompt}\n\nNOVELTY RETRY (attempt {attempt}/"
                f"{PAIR_GENERATION_ATTEMPTS}): The task was too similar. "
                "Change its central concept, required operation, inputs, and "
                "scenario. Keep the required answer type and valid six-field "
                f"structure.\n\n{json_instruction}"
            )
        return (
            f"{base_prompt}\n\nFORMAT CORRECTION (attempt {attempt}/"
            f"{PAIR_GENERATION_ATTEMPTS}): {failure} Discard the previous "
            "output. Return one object only, with exactly these keys and no "
            f"wrapper: {schema}\n\n{json_instruction}"
        )

    @staticmethod
    def _missing_artifact_followup(value):
        """Request omitted code while preserving the rejected pair."""
        response = ""
        if isinstance(value, dict):
            response = str(value.get("response") or "").strip()
        serialized_response = json.dumps(response, ensure_ascii=False)
        return (
            "Your previous JSON question refers to Python code or an "
            "expression but does not include it. Keep the same intended task "
            "and reference answer, but include the complete executable code "
            "or expression directly in the `request` field. The previous "
            f"reference response was {serialized_response}. Return the full "
            "six-field JSON object only."
        )

    def generate(self):
        """Generate a benchmark JSON via the selected model."""
        data = request.get_json(silent=True) or {}

        category = (data.get("category") or "").strip()
        new_category = (data.get("new_category") or "").strip()
        if category == "__new__":
            category = new_category

        difficulty = (data.get("difficulty") or "").strip()
        model_spec = (data.get("model") or "").strip()
        system_prompt = data.get("system_prompt") or ""
        user_prompt = data.get("user_prompt") or ""
        user_prompt_template = data.get("user_prompt_template") or user_prompt

        try:
            parameters = self._validate_parameters(data)
            similarity_cutoff = self._validate_similarity_cutoff(data)
            variation_ranges = self._validate_variation_ranges(data)
            more_variants = data.get("more_variants", False)
            if not isinstance(more_variants, bool):
                raise ValueError("More variants setting is invalid.")
            desired_answer_types, allow_key_points = (
                self._validate_desired_answers(data)
            )
            extra_parameters = ChatRequestWorkflow.model_parameters(
                data.get("model_params")
            )
        except ValueError as error:
            return jsonify({"error": str(error)}), 400
        create_log = bool(data.get("create_log", False))
        use_lora = data.get("use_lora")
        use_saved_lora = None
        if use_lora is True:
            use_saved_lora = True
        elif use_lora is False:
            use_saved_lora = False
        tool_scope = data.get("tool_scope", [])
        if not isinstance(tool_scope, list):
            tool_scope = []
        tool_scope = [str(item) for item in tool_scope if str(item).strip()]

        try:
            current_settings = self.settings.get()
            current_settings["use_lora"] = bool(use_lora)
            current_settings["tool_scope"] = tool_scope
            self.settings.save(current_settings)
        except Exception:
            current_app.logger.exception("Could not save create-benchmark settings")

        topics = data.get("topics") or []
        filled_topics = [
            topic for topic in topics
            if isinstance(topic, dict) and (topic.get("name") or "").strip()
        ]

        errors = []
        if not category:
            errors.append("Category is required.")
        if difficulty not in {"Easy", "Normal", "Hard"}:
            errors.append("Difficulty is required.")
        if not model_spec or "::" not in model_spec:
            errors.append("Model is required.")
        if not filled_topics:
            errors.append("At least one main topic is required.")
        for topic in filled_topics:
            topic_name = topic["name"]
            pairs = (topic.get("pairs") or "").strip()
            if pairs:
                try:
                    value = int(pairs)
                except ValueError:
                    errors.append(
                        f"Request-response pairs for '{topic_name}' must be a number."
                    )
                    continue
                if value < 1 or value > 100:
                    errors.append(
                        f"Request-response pairs for '{topic_name}' must be "
                        "between 1 and 100."
                    )

        if errors:
            return jsonify({"error": errors[0]}), 400

        if category.casefold() != UNCATEGORIZED.casefold():
            self.topics.save(category, filled_topics)

        try:
            provider, model = self.service.resolve_online_model(model_spec)
        except ProviderValidationError as error:
            return jsonify({"error": str(error)}), 400
        except ProviderOfflineError as error:
            return jsonify({"error": str(error)}), 503

        generation = {
            "category": category,
            "difficulty": difficulty,
            "model_spec": model_spec,
            "provider": provider,
            "model": model,
            "system_prompt": system_prompt,
            "user_prompt": user_prompt,
            "user_prompt_template": user_prompt_template,
            "topics": filled_topics,
            "desired_answer_types": desired_answer_types,
            "allow_key_points": allow_key_points,
            "more_variants": more_variants,
            "similarity_cutoff": similarity_cutoff,
            "variation_ranges": variation_ranges,
            "parameters": parameters,
            "extra_parameters": extra_parameters,
            "create_log": create_log,
            "use_saved_lora": use_saved_lora,
            "tool_scope": tool_scope,
        }

        stream_requested = (
            request.args.get("stream") == "1"
            or "text/event-stream" in (request.accept_mimetypes or "")
        )

        if not stream_requested:
            result = None
            try:
                for event in self._generation_events(**generation):
                    if event.get("type") == "result":
                        result = event
            except BenchmarkGenerationError as error:
                return jsonify({"error": str(error)}), error.status
            if result is None:
                return jsonify({"error": "The model did not return valid JSON."}), 502
            payload = dict(result)
            payload.pop("type", None)
            return jsonify(payload)

        def generate_stream():
            try:
                for event in self._generation_events(**generation):
                    yield f"data: {json.dumps(event)}\n\n"
            except BenchmarkGenerationError as error:
                payload = {"type": "error", "error": str(error)}
                yield f"data: {json.dumps(payload)}\n\n"

        return Response(
            stream_with_context(generate_stream()),
            mimetype="text/event-stream",
        )

    def _create_benchmark_tool_bindings(self, provider, tool_scope):
        """Return enabled MCP tool bindings selected for benchmark creation."""
        from models.mcp_settings import MCP_SETTINGS

        global_settings = MCP_SETTINGS.global_settings()
        if global_settings.get("enabled") is not True:
            return []
        selected = {
            str(item).strip().casefold()
            for item in (tool_scope or [])
            if str(item).strip()
        }
        if not selected:
            return []
        try:
            from services.chat_tools import ChatToolService
            service = ChatToolService(self.service)
            bindings = service.bindings(provider)
        except Exception:
            current_app.logger.exception("Could not load tool bindings for benchmark creation")
            return []
        filtered = []
        for binding in bindings:
            tool_name = str(getattr(binding, "tool", "") or "")
            service_name = str(getattr(binding, "service", "") or "")
            source_name = str(getattr(binding, "source", "") or "")
            display = service_name.split("::")[-1] if service_name else service_name
            short_tool = tool_name.split("__")[-1] if tool_name else tool_name
            keys = {
                f"{service_name}::{tool_name}",
                f"{source_name}::{service_name}::{tool_name}",
                f"{display}::{tool_name}",
                f"{display}::{short_tool}",
            }
            if {k.casefold() for k in keys} & selected:
                filtered.append(binding)
        return filtered

    def _system_prompt_with_tools(self, system_prompt, bindings):
        if not bindings:
            return system_prompt
        from models.mcp_settings import MCP_SETTINGS

        settings = MCP_SETTINGS.global_settings()
        template = str(settings.get("guidance_template") or "").strip()
        if not template:
            return system_prompt
        if settings.get("automatic_tool_scope", False):
            names = sorted(
                {f"{b.service}: {b.tool}" for b in bindings},
                key=str.casefold,
            )
        else:
            names = sorted(
                {f"{b.source}::{b.service}::{b.tool}" for b in bindings},
                key=str.casefold,
            )
        if not names:
            return system_prompt
        tool_list = "\n".join(f"- {name}" for name in names)
        guidance = template.replace("{tools}", tool_list)
        if "{tools}" not in template:
            guidance = f"{guidance}\n\nAvailable tools:\n{tool_list}".strip()
        policy = settings.get("tool_policy")
        if policy == "ask":
            guidance += "\n\nTool use was approved by the user for this response."
        elif policy == "manual":
            guidance += "\n\nThe user explicitly requested tool use for this response."
        base = str(system_prompt or "").rstrip()
        return f"{base}\n\n{guidance}".strip()

    def _generation_events(
        self,
        category,
        difficulty,
        model_spec,
        provider,
        model,
        system_prompt,
        user_prompt,
        user_prompt_template,
        topics,
        desired_answer_types,
        allow_key_points,
        more_variants,
        similarity_cutoff,
        parameters,
        extra_parameters,
        create_log,
        variation_ranges=None,
        use_saved_lora=None,
        tool_scope=None,
    ):
        """Generate individual pairs and assemble the final benchmark JSON."""
        tool_bindings = self._create_benchmark_tool_bindings(provider, tool_scope)
        type_policies = {
            answer_type: read_prompt_template(filename)
            for answer_type, filename in ANSWER_TYPE_PROMPT_FILES.items()
        }
        document = []
        creation_log = {}
        character_count = 0
        topics_done = 0

        timestamp = datetime.now().strftime("%Y%m%d%H%M")
        safe_category = self._sanitize_filename_part(category)
        filename = self.repository.unique_filename(
            f"Benchmark-prompts-{timestamp}-{safe_category}-{difficulty}"
        )
        log_filename = (
            f"{filename.rsplit('.', 1)[0]}-creation.json"
            if create_log
            else None
        )
        metadata_saved = False

        yield {
            "type": "started",
            "filename": filename,
            "log_filename": log_filename,
        }

        for topic in topics:
            topic_name = topic["name"].strip()
            expected = self._pair_target(topic)
            topic_document = {topic_name: {"benchmarks": []}}
            document.append(topic_document)
            benchmarks = topic_document[topic_name]["benchmarks"]
            generations = []
            if create_log:
                creation_log[topic_name] = {"generations": generations}
            type_schedule = self._answer_type_schedule(
                desired_answer_types,
                expected,
            )
            variation_schedule = self._variation_target_schedule(
                type_schedule
            )

            pair_number = 1
            discarded_candidates = 0
            while pair_number <= expected:
                selected_answer_type = type_schedule[pair_number - 1]
                base_variation_target = variation_schedule[pair_number - 1]
                target_pool = VARIATION_TARGETS[selected_answer_type]
                target_offset = target_pool.index(base_variation_target)
                variation_target = target_pool[
                    (target_offset + discarded_candidates) % len(target_pool)
                ]
                all_previous_items = list(benchmarks)
                previous_items = [
                    item
                    for item in all_previous_items
                    if item.get("answer_type") == selected_answer_type
                ]
                pair_system_prompt = self._render_system_prompt(
                    system_prompt,
                    selected_answer_type,
                    type_policies[selected_answer_type],
                )
                pair_system_prompt = self._system_prompt_with_tools(
                    pair_system_prompt,
                    tool_bindings,
                )
                pair_prompt = self._render_pair_prompt(
                    user_prompt_template,
                    category,
                    difficulty,
                    topic_name,
                    selected_answer_type,
                    allow_key_points,
                    variation_target=variation_target,
                )
                parsed = None
                attempt_prompt = pair_prompt
                similarity_candidates = []
                similarity_fallback = None
                accepted_candidate = False
                retry_messages = None
                last_attempt_messages = None
                generation_entry = None
                if create_log:
                    generation_entry = {
                        "pair": pair_number,
                        "candidate": discarded_candidates + 1,
                        "selected_answer_type": selected_answer_type,
                        "resolved_answer_type": None,
                        "variation_target": variation_target,
                        "attempts": [],
                    }
                    generations.append(generation_entry)
                yield {
                    "type": "processing",
                    "topic": topic_name,
                    "pair": pair_number,
                    "expected": expected,
                    "answer_type": selected_answer_type,
                }
                for attempt in range(1, PAIR_GENERATION_ATTEMPTS + 1):
                    content = ""
                    activity_characters = 0
                    round_parameters = (
                        self._varied_generation_parameters(
                            parameters,
                            variation_ranges,
                        )
                        if more_variants
                        else dict(parameters)
                    )
                    round_parameters["seed"] = secrets.randbelow(4294967296)
                    attempt_messages = (
                        copy.deepcopy(retry_messages)
                        if retry_messages is not None
                        else [
                            {
                                "role": "system",
                                "content": pair_system_prompt,
                            },
                            {"role": "user", "content": attempt_prompt},
                        ]
                    )
                    last_attempt_messages = attempt_messages
                    retry_messages = None
                    attempt_record = None
                    if generation_entry is not None:
                        attempt_request_body = {
                            "model": model,
                            "messages": attempt_messages,
                            **{
                                name: value
                                for name, value in round_parameters.items()
                                if value is not None
                            },
                            **self.service.local_extra_parameters(
                                provider, extra_parameters
                            ),
                        }
                        attempt_record = {
                            "attempt": attempt,
                            "status": "running",
                            "request_body": attempt_request_body,
                        }
                        generation_entry["attempts"].append(attempt_record)
                        self.repository.save_json_log(
                            log_filename,
                            creation_log,
                        )
                    try:
                        if tool_bindings:
                            from services.chat_tools import ChatToolService
                            tool_service = ChatToolService(self.service)
                            response_text, _usage, _transcript = tool_service.complete(
                                provider,
                                model,
                                attempt_messages,
                                tool_bindings,
                                {
                                    "temperature": round_parameters.get("temperature"),
                                    "top_p": round_parameters.get("top_p"),
                                    "top_k": round_parameters.get("top_k"),
                                    "min_p": round_parameters.get("min_p"),
                                    "seed": round_parameters.get("seed"),
                                },
                                extra_parameters,
                            )
                            content = str(response_text or "")
                            if content:
                                yield {"type": "activity"}
                            event = {"type": "done"}

                            class _Done(Exception):
                                pass


                            pass
                        else:
                            for event in self.service.benchmark_generation_stream(
                                provider,
                                model,
                                pair_system_prompt,
                                attempt_prompt,
                                **round_parameters,
                                extra_parameters=extra_parameters,
                                use_saved_lora=use_saved_lora,
                                messages=attempt_messages,
                            ):
                                if event.get("type") == "chunk":
                                    text = event.get("text") or ""
                                    if not text:
                                        continue
                                    first_chunk = not content
                                    content += text
                                    activity_characters += len(text)
                                    if first_chunk or activity_characters >= 128:
                                        activity_characters = 0
                                        yield {"type": "activity"}
                    except Exception as error:
                        if attempt_record is not None:
                            attempt_record.update(
                                {
                                    "status": "request_error",
                                    "error": str(error),
                                }
                            )
                            self.repository.save_json_log(
                                log_filename,
                                creation_log,
                            )
                        current_app.logger.exception(
                            "Benchmark generation failed for provider=%s model=%s",
                            provider,
                            model,
                        )
                        raise BenchmarkGenerationError(str(error)) from error

                    response_guard = inspect_model_response(
                        provider,
                        model,
                        content,
                    )
                    if response_guard and response_guard["blocked"]:
                        if attempt_record is not None:
                            attempt_record.update(
                                {
                                    "status": "blocked",
                                    "raw_response": content,
                                }
                            )
                            self.repository.save_json_log(
                                log_filename,
                                creation_log,
                            )
                        raise BenchmarkGenerationError(
                            "Malicious response detected. Benchmark generation was blocked.",
                            422,
                        )

                    character_count += len(content)
                    raw_parsed = self._extract_json(content)
                    parsed = copy.deepcopy(raw_parsed)
                    payload_repairs = self._repair_pair_payload(parsed)
                    if self._promote_missing_response(parsed):
                        payload_repairs.append(
                            "promoted an accepted answer to response"
                        )
                    if attempt_record is not None and payload_repairs:
                        attempt_record["payload_repairs"] = payload_repairs
                    original_answer_type = self._apply_reference_code_type(
                        parsed
                    )
                    if self._promote_invalid_typed_response(
                        parsed,
                        topic_name,
                    ):
                        payload_repairs.append(
                            "promoted a valid typed alternative to response"
                        )
                        if attempt_record is not None:
                            attempt_record["payload_repairs"] = payload_repairs
                    self._normalize_code_payload(parsed, topic_name)
                    self._normalize_accepted_answers(parsed)
                    resolved_answer_type = (
                        parsed.get("answer_type")
                        if isinstance(parsed, dict)
                        else selected_answer_type
                    )
                    active_similarity_cutoff = similarity_cutoff
                    comparison_items = previous_items
                    if (
                        isinstance(parsed, dict)
                        and parsed.get("answer_type")
                        != selected_answer_type
                    ):
                        comparison_items = [
                            item
                            for item in all_previous_items
                            if item.get("answer_type")
                            == parsed.get("answer_type")
                        ]
                    failure = self._pair_validation_error(
                        parsed,
                        [selected_answer_type],
                        allow_key_points,
                        comparison_items,
                        active_similarity_cutoff,
                        all_previous_items,
                        topic_name,
                    )
                    if failure is None:
                        accepted_candidate = True
                        if attempt_record is not None:
                            attempt_record.update(
                                {
                                    "status": "accepted",
                                    "raw_response": content,
                                    "parsed_response": raw_parsed,
                                    "normalized_response": parsed,
                                }
                            )
                            if original_answer_type is not None:
                                attempt_record["answer_type_override"] = {
                                    "from": original_answer_type,
                                    "to": "code",
                                }
                            self.repository.save_json_log(
                                log_filename,
                                creation_log,
                            )
                        break

                    matched_question = None
                    matched_similarity = None
                    matched_profile = None
                    if (
                        isinstance(parsed, dict)
                        and failure == DUPLICATE_QUESTION_ERROR
                    ):
                        matched_item = self._matching_exact_request(
                            parsed,
                            all_previous_items,
                        )
                        if matched_item is not None:
                            matched_item, matched_profile = closest_item(
                                parsed,
                                [matched_item],
                            )
                        else:
                            matched_item, request_profile = (
                                self._closest_previous_request(
                                    parsed,
                                    all_previous_items,
                                    active_similarity_cutoff,
                                )
                            )
                            if matched_item is not None:
                                matched_item, matched_profile = closest_item(
                                    parsed,
                                    [matched_item],
                                )
                                matched_profile.update(
                                    {
                                        "score": max(
                                            matched_profile["score"],
                                            request_profile["score"],
                                        ),
                                        "request_intent": request_profile[
                                            "score"
                                        ],
                                        "request_identifier_similarity": (
                                            request_profile.get(
                                                "identifier_similarity",
                                                0.0,
                                            )
                                        ),
                                        "request_inline_similarity": (
                                            request_profile.get(
                                                "inline_similarity"
                                            )
                                        ),
                                        "request_decisive_contrast": (
                                            request_profile.get(
                                                "decisive_contrast",
                                                False,
                                            )
                                        ),
                                    }
                                )
                            else:
                                (
                                    matched_item,
                                    matched_profile,
                                ) = self._closest_previous_item(
                                    parsed,
                                    comparison_items,
                                    active_similarity_cutoff,
                                )
                        if matched_item is not None:
                            matched_question = matched_item.get("request")
                            matched_similarity = matched_profile["score"]
                    if attempt_record is not None:
                        attempt_record.update(
                            {
                                "status": "rejected",
                                "raw_response": content,
                                "parsed_response": raw_parsed,
                                "normalized_response": parsed,
                                "validation_error": failure,
                            }
                        )
                        if original_answer_type is not None:
                            attempt_record["answer_type_override"] = {
                                "from": original_answer_type,
                                "to": "code",
                            }
                        if matched_profile is not None:
                            attempt_record.update(
                                {
                                    "matched_question": matched_question,
                                    "similarity_profile": {
                                        name: (
                                            round(value, 4)
                                            if type(value) in (int, float)
                                            else value
                                        )
                                        for name, value in matched_profile.items()
                                    },
                                }
                            )
                        self.repository.save_json_log(
                            log_filename,
                            creation_log,
                        )
                    if (
                        failure == DUPLICATE_QUESTION_ERROR
                        and matched_question is not None
                        and matched_similarity is not None
                    ):
                        similarity_candidates.append(
                            {
                                "attempt": attempt,
                                "parsed": parsed,
                                "prompt": attempt_prompt,
                                "messages": copy.deepcopy(attempt_messages),
                                "parameters": dict(round_parameters),
                                "matched_question": matched_question,
                                "similarity": matched_similarity,
                                "similarity_cutoff": active_similarity_cutoff,
                                "similarity_profile": matched_profile,
                            }
                        )
                    if (
                        attempt >= SIMILARITY_FALLBACK_ATTEMPTS
                        and similarity_candidates
                    ):
                        selected_candidate = min(
                            similarity_candidates,
                            key=lambda candidate: (
                                candidate["similarity"],
                                candidate["attempt"],
                            ),
                        )
                        if (
                            selected_candidate["similarity"]
                            >= SIMILARITY_FALLBACK_CEILING
                        ):
                            selected_candidate = None
                    else:
                        selected_candidate = None
                    if selected_candidate is not None:
                        parsed = selected_candidate["parsed"]
                        attempt_prompt = selected_candidate["prompt"]
                        last_attempt_messages = selected_candidate["messages"]
                        round_parameters = selected_candidate["parameters"]
                        similarity_fallback = {
                            "attempt": selected_candidate["attempt"],
                            "candidate_count": len(similarity_candidates),
                            "similarity_cutoff": selected_candidate[
                                "similarity_cutoff"
                            ],
                            "selected_similarity": round(
                                selected_candidate["similarity"],
                                4,
                            ),
                            "matched_question": selected_candidate[
                                "matched_question"
                            ],
                            "similarity_profile": {
                                name: (
                                    round(value, 4)
                                    if type(value) in (int, float)
                                    else value
                                )
                                for name, value in selected_candidate[
                                    "similarity_profile"
                                ].items()
                            },
                        }
                        if generation_entry is not None:
                            for logged_attempt in generation_entry["attempts"]:
                                if (
                                    logged_attempt["attempt"]
                                    == selected_candidate["attempt"]
                                ):
                                    logged_attempt["status"] = (
                                        "accepted_similarity_fallback"
                                    )
                                    break
                            self.repository.save_json_log(
                                log_filename,
                                creation_log,
                            )
                        yield {
                            "type": "similarity_fallback",
                            "topic": topic_name,
                            "pair": pair_number,
                            "expected": expected,
                            "answer_type": selected_answer_type,
                            **similarity_fallback,
                        }
                        accepted_candidate = True
                        break
                    retry_event = {
                        "type": "retry",
                        "topic": topic_name,
                        "pair": pair_number,
                        "expected": expected,
                        "answer_type": selected_answer_type,
                        "attempt": attempt,
                        "max_attempts": PAIR_GENERATION_ATTEMPTS,
                        "error": failure,
                        "will_continue": attempt == PAIR_GENERATION_ATTEMPTS,
                    }
                    if matched_question is not None:
                        retry_event.update(
                            {
                                "similarity_cutoff": active_similarity_cutoff,
                                "question_similarity": round(
                                    matched_similarity,
                                    4,
                                ),
                            }
                        )
                    yield retry_event
                    if attempt == PAIR_GENERATION_ATTEMPTS:
                        if generation_entry is not None:
                            generation_entry.update(
                                {
                                    "status": "discarded",
                                    "final_validation_error": failure,
                                }
                            )
                            self.repository.save_json_log(
                                log_filename,
                                creation_log,
                            )
                        yield {
                            "type": "candidate_discarded",
                            "topic": topic_name,
                            "pair": pair_number,
                            "expected": expected,
                            "answer_type": selected_answer_type,
                            "attempts": PAIR_GENERATION_ATTEMPTS,
                            "error": failure,
                        }
                        break
                    retry_prompt = self._render_pair_prompt(
                        user_prompt_template,
                        category,
                        difficulty,
                        topic_name,
                        selected_answer_type,
                        allow_key_points,
                        previous_question=matched_question,
                        variation_target=variation_target,
                    )
                    attempt_prompt = self._repair_pair_prompt(
                        retry_prompt,
                        attempt + 1,
                        failure,
                        selected_answer_type,
                        allow_key_points,
                    )
                    if failure == MISSING_ARTIFACT_ERROR and content:
                        followup = self._missing_artifact_followup(parsed)
                        retry_messages = [
                            *attempt_messages,
                            {"role": "assistant", "content": content},
                            {"role": "user", "content": followup},
                        ]
                        attempt_prompt = followup

                if not accepted_candidate:
                    discarded_candidates += 1
                    continue

                benchmarks.append(parsed)

                if generation_entry is not None:
                    request_body = {
                        "model": model,
                        "messages": last_attempt_messages,
                        **{
                            name: value
                            for name, value in round_parameters.items()
                            if value is not None
                        },
                        **self.service.local_extra_parameters(
                            provider, extra_parameters
                        ),
                    }
                    generation_entry.update(
                        {
                            "resolved_answer_type": parsed.get(
                                "answer_type",
                                selected_answer_type,
                            ),
                            "request_body": request_body,
                            "raw_response": parsed,
                        }
                    )
                    if parsed.get("answer_type") != selected_answer_type:
                        generation_entry["answer_type_override"] = {
                            "from": selected_answer_type,
                            "to": parsed.get("answer_type"),
                        }
                    if similarity_fallback is not None:
                        generation_entry["similarity_fallback"] = (
                            similarity_fallback
                        )

                try:
                    self.repository.save_progress(filename, document)
                    if create_log:
                        self.repository.save_json_log(
                            log_filename,
                            creation_log,
                        )
                except OSError as error:
                    current_app.logger.exception(
                        "Could not save benchmark creation progress"
                    )
                    raise BenchmarkGenerationError(
                        "The generated pair could not be saved."
                    ) from error

                if not metadata_saved:
                    create_category(category)
                    self.metadata.metadata(
                        filename,
                        {
                            "category": category,
                            "difficulty": difficulty,
                            "notes": "",
                            "generation_prompt": user_prompt,
                            "model_name": model_spec,
                        },
                    )
                    metadata_saved = True

                yield {
                    "type": "progress",
                    "topic": topic_name,
                    "pairs": pair_number,
                    "expected": expected,
                    "answer_type": parsed.get(
                        "answer_type",
                        selected_answer_type,
                    ),
                    "topics_done": topics_done,
                    "filename": filename,
                    "log_filename": log_filename,
                }
                pair_number += 1
                discarded_candidates = 0

            topics_done += 1

        yield {
            "type": "result",
            "message": "Benchmark JSON is ready.",
            "filename": filename,
            "characters": character_count,
            "log_filename": log_filename,
        }


create_benchmark_controller = CreateBenchmarkController()
