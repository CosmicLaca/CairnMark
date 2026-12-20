"""Provider catalog access and provider-configuration business rules."""

import inspect
import hashlib
import json
import logging
import re
import urllib.error
import urllib.parse
import urllib.request


from dataclasses import dataclass
from pathlib import Path

import anthropic
import grpc
import httpx2
import openai
from google import genai
from google.genai import errors as google_errors
from google.genai import types as google_types
from mistralai.client import Mistral
from mistralai.client import errors as mistral_errors
from openrouter import OpenRouter
from openrouter.errors import NoResponseError, ResponseValidationError
from openrouter.errors.openroutererror import OpenRouterError
from xai_sdk import Client as XaiClient
from xai_sdk.chat import assistant as xai_assistant
from xai_sdk.chat import system as xai_system
from xai_sdk.chat import user as xai_user

from models.average_speed import AVERAGE_SPEEDS
from models.model_quality import MODEL_QUALITY
from models.model_storage import MODEL_CONFIGURATIONS
from models.parameter_storage import LORA_SETTINGS, MODEL_PARAMETERS
from services.cli_runtime import (
    CLI_DEFAULT_MODEL,
    CliRuntimeError,
    ProviderCliRuntime,
)
from services.opencode_runtime import OpenCodeRuntimeClient


logger = logging.getLogger(__name__)


class ProviderValidationError(ValueError):
    """Raised when provider input cannot form a valid configuration."""


class ProviderConflictError(ValueError):
    """Raised when provider state conflicts with its saved configuration."""


class ProviderOfflineError(ConnectionError):
    """Raised when a configured provider cannot currently be reached."""


class ProviderCatalogError(OSError):
    """Raised when a provider returns a safe, user-actionable HTTP failure."""


CATALOG_ERRORS = (
    OSError,
    ValueError,
)

GIB_BYTES = 1024 ** 3
UUID_MODEL_PREFIX = re.compile(
    r"^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-5][0-9a-fA-F]{3}-"
    r"[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}:(.+)$"
)
SPLIT_GGUF_SHARD = re.compile(
    r"^(?P<prefix>.*)-(?P<index>\d{5})-of-(?P<total>\d{5})\.gguf$",
    re.IGNORECASE,
)
TRANSLATION_LANGUAGES_PATTERN = re.compile(
    r"set\s+languages\s*=\s*(\{.*?\})\s*-?%\}",
    re.IGNORECASE | re.DOTALL,
)


def rounded_size_gb(size_bytes):
    """Round a byte count to the nearest whole gigabyte."""
    if not isinstance(size_bytes, (int, float)) or size_bytes <= 0:
        return None
    return int(size_bytes / GIB_BYTES + 0.5)


def model_display_name(spec, model_id, reported_name=None):
    """Return a friendly custom-model label without changing its request ID."""
    match = UUID_MODEL_PREFIX.fullmatch(str(model_id))
    if spec.name.startswith("custom:") and match:
        provider_name = re.sub(r"\s+", "", spec.display_name)
        return f"{provider_name}:{match.group(1)}"
    return str(reported_name or model_id)


SDK_ERRORS = (
    anthropic.AnthropicError,
    google_errors.APIError,
    grpc.RpcError,
    httpx2.RequestError,
    mistral_errors.MistralError,
    NoResponseError,
    openai.OpenAIError,
    OpenRouterError,
    ResponseValidationError,
)


@dataclass(frozen=True)
class ProviderSpec:
    """Describe behavior that differs between supported providers."""

    name: str
    display_name: str
    fixed_endpoint: str | None = None
    fixed_port: int | None = None
    requires_api_key: bool = False
    supports_api_key: bool = False
    local: bool = False
    single_live_model: bool = False
    catalog_endpoint: str | None = None
    api_key_header: str = "Authorization"
    api_key_prefix: str = "Bearer "
    catalog_headers: tuple[tuple[str, str], ...] = ()
    sdk_client: str | None = None
    rejected_api_key_prefixes: tuple[str, ...] = ()
    rejected_api_key_message: str | None = None
    extra_body_parameters: tuple[tuple[str, str], ...] = ()
    cli_runtime: bool = False


PROVIDER_SPECS = {
    spec.name: spec
    for spec in (
        ProviderSpec(
            "llama.cpp",
            "llama.cpp",
            local=True,
            sdk_client="openai",
            extra_body_parameters=(
                ("top_k", "top_k"),
                ("min_p", "min_p"),
                ("repeat_penalty", "repeat_penalty"),
                ("repeat_last_n", "repeat_last_n"),
                ("dry_multiplier", "dry_multiplier"),
            ),
        ),
        ProviderSpec(
            "vllm",
            "vLLM",
            local=True,
            single_live_model=True,
            sdk_client="openai",
            extra_body_parameters=(
                ("top_k", "top_k"),
                ("min_p", "min_p"),
                ("repeat_penalty", "repetition_penalty"),
            ),
        ),
        ProviderSpec(
            "openrouter",
            "OpenRouter",
            fixed_endpoint="https://openrouter.ai/api/v1",
            fixed_port=443,
            requires_api_key=True,
            sdk_client="openrouter",
        ),
        ProviderSpec(
            "openai",
            "OpenAI",
            fixed_endpoint="https://api.openai.com/v1",
            fixed_port=443,
            requires_api_key=True,
            sdk_client="openai",
            cli_runtime=True,
        ),
        ProviderSpec(
            "google",
            "Google Gemini",
            fixed_endpoint="https://generativelanguage.googleapis.com/v1beta",
            fixed_port=443,
            requires_api_key=True,
            api_key_header="x-goog-api-key",
            api_key_prefix="",
            sdk_client="google",
            cli_runtime=True,
        ),
        ProviderSpec(
            "anthropic",
            "Anthropic",
            fixed_endpoint="https://api.anthropic.com",
            fixed_port=443,
            requires_api_key=True,
            api_key_header="x-api-key",
            api_key_prefix="",
            catalog_headers=(("anthropic-version", "2023-06-01"),),
            sdk_client="anthropic",
            cli_runtime=True,
        ),
        ProviderSpec(
            "mistral",
            "Mistral",
            fixed_endpoint="https://api.mistral.ai/v1",
            fixed_port=443,
            requires_api_key=True,
            sdk_client="mistral",
        ),
        ProviderSpec(
            "deepseek",
            "DeepSeek",
            fixed_endpoint="https://api.deepseek.com/v1",
            fixed_port=443,
            requires_api_key=True,
            sdk_client="openai",
        ),
        ProviderSpec(
            "opencode",
            "OpenCode",
            fixed_endpoint="https://opencode.ai/inference/openai/v1",
            fixed_port=443,
            requires_api_key=True,
            catalog_endpoint="https://opencode.ai/inference/v1",
            catalog_headers=(("User-Agent", "Cairnmark/1.0"),),
            sdk_client="openai",
            extra_body_parameters=(("top_k", "top_k"),),
            cli_runtime=True,
        ),
        ProviderSpec(
            "opencode-zen",
            "OpenCode-ZEN",
            fixed_endpoint="https://opencode.ai/zen/v1",
            fixed_port=443,
            requires_api_key=True,
            catalog_headers=(("User-Agent", "Cairnmark/1.0"),),
            sdk_client="openai",
            extra_body_parameters=(("top_k", "top_k"),),
        ),
        ProviderSpec(
            "zai",
            "Z.ai",
            fixed_endpoint="https://api.z.ai/api/paas/v4",
            fixed_port=443,
            requires_api_key=True,
            sdk_client="openai",
        ),
        ProviderSpec(
            "grok",
            "Grok",
            fixed_endpoint="https://api.x.ai/v1",
            fixed_port=443,
            requires_api_key=True,
            sdk_client="xai",
            rejected_api_key_prefixes=("gsk_",),
            rejected_api_key_message=(
                "Grok requires an xAI API key. Keys starting with gsk_ belong "
                "to Groq, which is a different provider."
            ),
            cli_runtime=True,
        ),
    )
}

CUSTOM_PROVIDER_SENTINEL = "__custom__"



LOCAL_MODEL_PARAMETER_KEYS = frozenset(
    {
        "dry_allowed_length",
        "dry_base",
        "dry_multiplier",
        "dry_penalty_last_n",
        "dynatemp_exponent",
        "dynatemp_range",
        "frequency_penalty",
        "ignore_eos",
        "max_tokens",
        "min_keep",
        "min_p",
        "mirostat",
        "mirostat_eta",
        "mirostat_tau",
        "n_discard",
        "n_keep",
        "n_predict",
        "presence_penalty",
        "repeat_last_n",
        "repeat_penalty",
        "reasoning_effort",
        "stop",
        "top_n_sigma",
        "typical_p",
        "xtc_probability",
        "xtc_threshold",
    }
)


class ProviderSdkClient:
    """Use provider-supported Python clients for catalogs and generation."""

    def __init__(
        self,
        anthropic_factory=anthropic.Anthropic,
        google_factory=genai.Client,
        mistral_factory=Mistral,
        openai_factory=openai.OpenAI,
        openrouter_factory=OpenRouter,
        xai_factory=XaiClient,
    ):
        self.anthropic_factory = anthropic_factory
        self.google_factory = google_factory
        self.mistral_factory = mistral_factory
        self.openai_factory = openai_factory
        self.openrouter_factory = openrouter_factory
        self.xai_factory = xai_factory

    @staticmethod
    def _field_value(container, key):
        """Read a catalog field from either a mapping or an SDK object."""
        if container is None:
            return None
        if isinstance(container, dict):
            return container.get(key)
        return getattr(container, key, None)

    @classmethod
    def response_mtp_stats(cls, response):
        """Return llama.cpp draft-token statistics for one response."""
        timings = cls._field_value(response, "timings")
        if timings is None:
            model_extra = cls._field_value(response, "model_extra")
            timings = cls._field_value(model_extra, "timings")
        drafted = cls._field_value(timings, "draft_n")
        accepted = cls._field_value(timings, "draft_n_accepted")
        try:
            drafted = 0 if isinstance(drafted, bool) else int(drafted)
        except (TypeError, ValueError):
            drafted = 0
        try:
            accepted = 0 if isinstance(accepted, bool) else int(accepted)
        except (TypeError, ValueError):
            accepted = 0
        if drafted <= 0:
            return None
        return {
            "mtp_used": True,
            "mtp_draft_tokens": drafted,
            "mtp_accepted_tokens": max(0, accepted),
        }

    @classmethod
    def response_mtp_used(cls, response):
        """Return whether llama.cpp drafted tokens for this response."""
        return cls.response_mtp_stats(response) is not None

    @staticmethod
    def _split_gguf_total_bytes(path):
        """Return total bytes for all shards of a split GGUF, if applicable."""
        match = SPLIT_GGUF_SHARD.match(path.name)
        if not match:
            return None
        prefix = match.group("prefix")
        total = match.group("total")
        total_size = 0
        found = False
        try:
            for sibling in path.parent.iterdir():
                if not sibling.is_file():
                    continue
                sibling_match = SPLIT_GGUF_SHARD.match(sibling.name)
                if not sibling_match:
                    continue
                if sibling_match.group("prefix") != prefix:
                    continue
                if sibling_match.group("total") != total:
                    continue
                total_size += sibling.stat().st_size
                found = True
        except OSError:
            return None
        return total_size if found else None

    @classmethod
    def _path_size_bytes(cls, raw_path):
        """Return a local file's size, or a local directory's contents size."""
        if not raw_path:
            return None
        try:
            path = Path(str(raw_path))
            if path.is_file():
                split_total = cls._split_gguf_total_bytes(path)
                if split_total is not None:
                    return split_total
                return path.stat().st_size
            if path.is_dir():
                return sum(
                    item.stat().st_size
                    for item in path.rglob("*")
                    if item.is_file()
                )
        except OSError:
            return None
        return None

    @staticmethod
    def _argument_value(args, flags):
        """Return the value that follows one of ``flags`` in an argument list."""
        if not isinstance(args, (list, tuple)):
            return None
        tokens = [str(token) for token in args]
        for index, token in enumerate(tokens):
            for flag in flags:
                if token == flag:
                    if index + 1 < len(tokens):
                        return tokens[index + 1]
                elif token.startswith(f"{flag}="):
                    return token[len(flag) + 1:]
        return None

    @classmethod
    def _model_size_bytes(cls, spec, model):
        """Return a local model's weight size in bytes when it can be found.

        llama.cpp reports ``meta.size`` for a loaded model and only the launch
        arguments for the rest, so the ``--model`` file path is used as a
        fallback. vLLM reports the served ``root`` path instead. Both paths
        are measured only when they exist on this machine.
        """
        if not spec.local:
            return None
        status = cls._field_value(model, "status")
        model_path = cls._argument_value(
            cls._field_value(status, "args"),
            ("--model", "-m"),
        )
        candidates = (
            cls._field_value(model, "root"),
            cls._field_value(model, "path"),
            model_path,
        )


        for candidate in candidates:
            if not candidate:
                continue
            try:
                path = Path(str(candidate))
            except OSError:
                continue
            if path.is_file():
                split_total = cls._split_gguf_total_bytes(path)
                if split_total is not None:
                    return split_total

        meta = cls._field_value(model, "meta")
        reported = cls._field_value(meta, "size")
        if isinstance(reported, (int, float)) and reported > 0:
            return int(reported)
        for candidate in candidates:
            size = cls._path_size_bytes(candidate)
            if size:
                return size
        return None

    @classmethod
    def _model_entry(cls, spec, model):
        model_id = str(getattr(model, "id", None) or getattr(model, "name", ""))
        reported_name = str(
            getattr(model, "display_name", None)
            or getattr(model, "name", None)
            or model_id
        )
        display_name = model_display_name(spec, model_id, reported_name)
        entry = {"id": model_id, "name": display_name}
        size_gb = rounded_size_gb(cls._model_size_bytes(spec, model))
        if size_gb is not None:
            entry["size_gb"] = size_gb
        return entry

    @staticmethod
    def _google_model_name(model):
        """Return the model name expected by Google generation methods."""
        model_name = str(model or "").strip()
        if model_name.startswith("models/"):
            return model_name.removeprefix("models/")
        return model_name

    @classmethod
    def _google_interaction_request(cls, messages, parameters, attachments=None):
        """Build Interactions API input while preserving the chat transcript."""
        system_text, conversation = cls._system_and_messages(messages)
        input_steps = []
        for index, message in enumerate(conversation):
            is_assistant = message.get("role") == "assistant"
            content = [
                {
                    "type": "text",
                    "text": str(message.get("content", "")),
                }
            ]
            if not is_assistant and index == len(conversation) - 1:
                for item in attachments or []:
                    media_type = item.get("type")
                    if media_type not in ("image", "audio", "video"):
                        continue
                    content.append(
                        {
                            "type": media_type,
                            "data": item.get("data", ""),
                            "mime_type": item.get("mime_type", ""),
                        }
                    )
            input_steps.append(
                {
                    "type": "model_output" if is_assistant else "user_input",
                    "content": content,
                }
            )

        generation_config = cls._provided_parameters(
            parameters,
            {
                "temperature": "temperature",
                "top_p": "top_p",
                "max_tokens": "max_output_tokens",
            },
        )
        seed = parameters.get("seed") if parameters else None
        if seed is not None:
            seed = int(seed)
            generation_config["seed"] = (
                (seed + (2 ** 31)) % (2 ** 32)
            ) - (2 ** 31)
        return system_text, input_steps, generation_config

    @staticmethod
    def _deduplicate_entries(entries):
        """Collapse provider aliases that share one display name."""
        seen = set()
        unique = []
        for entry in entries:
            key = entry["name"] or entry["id"]
            if key in seen:
                continue
            seen.add(key)
            unique.append(entry)
        return unique

    @staticmethod
    def _error_status(error):
        status = getattr(error, "status_code", None) or getattr(error, "code", None)
        if callable(status):
            status = status()
        if isinstance(status, grpc.StatusCode):
            status = {
                grpc.StatusCode.UNAUTHENTICATED: 401,
                grpc.StatusCode.PERMISSION_DENIED: 403,
                grpc.StatusCode.RESOURCE_EXHAUSTED: 429,
                grpc.StatusCode.INVALID_ARGUMENT: 400,
            }.get(status, status.name)
        if status:
            return status
        name = type(error).__name__.lower()
        return 401 if "unauthorized" in name else None

    @staticmethod
    def _status_suffix(status):
        if not status:
            return ""
        label = f"HTTP {status}" if isinstance(status, int) else status
        return f" ({label})"

    @classmethod
    def _catalog_error(cls, spec, error):
        status = cls._error_status(error)
        body = getattr(error, "body", None)
        error_detail = body.get("error", {}) if isinstance(body, dict) else {}
        if (
            isinstance(error_detail, dict)
            and error_detail.get("code") == "api_key_expired"
        ):
            return ProviderCatalogError(
                f"{spec.display_name} API key has expired; create a new key"
            )
        if status == 401:
            return ProviderCatalogError(
                f"{spec.display_name} rejected the API key (HTTP 401)"
            )
        if status == 403:
            return ProviderCatalogError(
                f"{spec.display_name} denied the request (HTTP 403); check key "
                "permissions, billing, and model access"
            )
        if status == 429:
            return ProviderCatalogError(
                f"{spec.display_name} rate limit was reached (HTTP 429)"
            )
        if status == 400:
            return ProviderCatalogError(
                f"{spec.display_name} rejected the request (HTTP 400); check "
                "the API key type and request settings"
            )
        suffix = cls._status_suffix(status)
        return ProviderCatalogError(
            f"{spec.display_name} model catalog request failed{suffix}"
        )

    def fetch_catalog(self, spec, api_key, timeout, base_url):
        """Return normalized model entries through the configured SDK."""
        try:
            if spec.sdk_client == "anthropic":
                with self.anthropic_factory(
                    api_key=api_key,
                    timeout=timeout,
                ) as client:
                    models = client.models.list(limit=1000)
                    return [self._model_entry(spec, model) for model in models]
            if spec.sdk_client == "google":
                options = google_types.HttpOptions(
                    api_version="v1beta",
                    timeout=int(timeout * 1000),
                )
                with self.google_factory(
                    api_key=api_key,
                    http_options=options,
                ) as client:
                    entries = []
                    for model in client.models.list():
                        actions = getattr(model, "supported_actions", None) or ()
                        if "generateContent" not in actions:
                            continue
                        entry = self._model_entry(spec, model)
                        entry["id"] = self._google_model_name(entry["id"])
                        entries.append(entry)
                    return entries
            if spec.sdk_client == "openrouter":
                with self.openrouter_factory(
                    api_key=api_key,
                    timeout_ms=int(timeout * 1000),
                ) as client:
                    response = client.models.list(limit=500)
                    models = response.result.data if response else []
                    return [self._model_entry(spec, model) for model in models]
            if spec.sdk_client == "mistral":
                with self.mistral_factory(
                    api_key=api_key,
                    timeout_ms=int(timeout * 1000),
                ) as client:
                    response = client.models.list()
                    models = getattr(response, "data", response) or []
                    return self._deduplicate_entries(
                        [self._model_entry(spec, model) for model in models]
                    )
            if spec.sdk_client == "xai":
                client = self.xai_factory(api_key=api_key, timeout=timeout)
                try:
                    models = client.models.list_language_models()
                    return [self._model_entry(spec, model) for model in models]
                finally:
                    client.close()
            if spec.sdk_client == "openai":
                with self.openai_factory(
                    api_key=api_key or "not-needed",
                    base_url=base_url,
                    timeout=timeout,
                    default_headers=dict(spec.catalog_headers) or None,
                ) as client:
                    return [
                        self._model_entry(spec, model)
                        for model in client.models.list()
                    ]
        except SDK_ERRORS as error:
            raise self._catalog_error(spec, error) from error
        raise ProviderValidationError("A valid provider SDK is required")

    @staticmethod
    def _system_and_messages(messages):
        system_text = next(
            (
                str(message.get("content", ""))
                for message in messages
                if message.get("role") == "system"
            ),
            "",
        )
        conversation = [
            message for message in messages if message.get("role") != "system"
        ]
        return system_text, conversation

    @staticmethod
    def _message_text(content):
        if isinstance(content, str):
            return content
        if isinstance(content, list):
            return "".join(
                str(
                    item.get("text", "")
                    if isinstance(item, dict)
                    else getattr(item, "text", "")
                )
                for item in content
            )
        return str(content or "")

    @staticmethod
    def _openai_messages_with_attachments(messages, attachments):
        media = [
            item for item in (attachments or [])
            if item.get("type") in ("image", "audio", "video")
        ]
        documents = [
            item for item in (attachments or [])
            if item.get("type") == "document"
        ]
        if not media and not documents:
            return messages
        converted = [dict(message) if isinstance(message, dict) else message for message in (messages or [])]
        last_user = None
        for index in range(len(converted) - 1, -1, -1):
            if isinstance(converted[index], dict) and converted[index].get("role") == "user":
                last_user = index
                break
        if last_user is None:
            converted.append({"role": "user", "content": ""})
            last_user = len(converted) - 1
        original = converted[last_user].get("content", "")
        if not isinstance(original, str):
            original = str(original or "")
        content = [{"type": "text", "text": original}]
        for item in documents:
            filename = item.get("original_name") or item.get("filename") or "document"
            content.append(
                {
                    "type": "text",
                    "text": f"Document: {filename}\n{item.get('data', '')}",
                }
            )
        for item in media:
            attachment_type = item.get("type")
            if attachment_type == "image":
                content.append(
                    {
                        "type": "image_url",
                        "image_url": {
                            "url": f"data:{item['mime_type']};base64,{item['data']}"
                        },
                    }
                )
            elif attachment_type == "audio":
                content.append(
                    {
                        "type": "input_audio",
                        "input_audio": {"data": item["data"]},
                    }
                )
            elif attachment_type == "video":
                content.append(
                    {
                        "type": "input_video",
                        "input_video": {"data": item["data"]},
                    }
                )
        converted[last_user]["content"] = content
        return converted

    @staticmethod
    def _anthropic_messages_with_attachments(conversation, attachments):
        images = [item for item in (attachments or []) if item.get("type") == "image"]
        if not images:
            return conversation
        converted = [dict(message) if isinstance(message, dict) else message for message in (conversation or [])]
        last_user = None
        for index in range(len(converted) - 1, -1, -1):
            if isinstance(converted[index], dict) and converted[index].get("role") == "user":
                last_user = index
                break
        if last_user is None:
            converted.append({"role": "user", "content": ""})
            last_user = len(converted) - 1
        original = converted[last_user].get("content", "")
        blocks = []
        if isinstance(original, list):
            blocks.extend(original)
        elif isinstance(original, str) and original.strip():
            blocks.append({"type": "text", "text": original})
        for item in images:
            blocks.append(
                {
                    "type": "image",
                    "source": {
                        "type": "base64",
                        "media_type": item["mime_type"],
                        "data": item["data"],
                    },
                }
            )
        converted[last_user]["content"] = blocks
        return converted

    @staticmethod
    def _provided_parameters(parameters, mapping):
        """Return only parameters explicitly supplied by the caller."""
        if not parameters:
            return {}
        return {
            target: parameters.get(source)
            for source, target in mapping.items()
            if parameters.get(source) is not None
        }

    @staticmethod
    def _supported_kwargs(callable_object, kwargs):
        """Drop optional fields rejected by the installed SDK method."""
        if not kwargs:
            return {}
        try:
            parameters = inspect.signature(callable_object).parameters.values()
        except (TypeError, ValueError):
            return dict(kwargs)
        if any(
            parameter.kind is inspect.Parameter.VAR_KEYWORD
            for parameter in parameters
        ):
            return dict(kwargs)
        accepted = {
            parameter.name
            for parameter in parameters
            if parameter.kind in {
                inspect.Parameter.POSITIONAL_OR_KEYWORD,
                inspect.Parameter.KEYWORD_ONLY,
            }
        }
        return {
            name: value
            for name, value in kwargs.items()
            if name in accepted
        }

    @classmethod
    def _extra_body(cls, spec, parameters):
        return cls._provided_parameters(
            parameters, dict(spec.extra_body_parameters)
        )

    def _openai_completion(
        self, spec, api_key, model, messages, parameters, timeout, base_url,
        extra_body=None, attachments=None, documents=None,
    ):
        kwargs = self._provided_parameters(
            parameters,
            {
                "temperature": "temperature",
                "top_p": "top_p",
                "max_tokens": "max_tokens",
            },
        )
        body_parameters = {
            **self._extra_body(spec, parameters),
            **(extra_body or {}),
        }
        combined_attachments = list(attachments or [])
        for document in (documents or []):
            combined_attachments.append(
                {
                    "type": "document",
                    "data": document.get("content", ""),
                    "mime_type": document.get("mime_type", "text/plain"),
                    "original_name": document.get("filename", "document"),
                }
            )
        if combined_attachments:
            messages = self._openai_messages_with_attachments(
                messages, combined_attachments
            )
        if body_parameters:
            kwargs["extra_body"] = body_parameters
        with self.openai_factory(
            api_key=api_key or "not-needed",
            base_url=base_url,
            timeout=timeout,
            default_headers=dict(spec.catalog_headers) or None,
        ) as client:
            kwargs = self._supported_kwargs(
                client.chat.completions.create,
                kwargs,
            )
            response = client.chat.completions.create(
                model=model,
                messages=messages,
                **kwargs,
            )
        content = self._message_text(response.choices[0].message.content)
        usage = response.usage
        result_usage = {
            "prompt_tokens": getattr(usage, "prompt_tokens", 0) if usage else 0,
            "completion_tokens": (
                getattr(usage, "completion_tokens", 0) if usage else 0
            ),
        }
        mtp_stats = self.response_mtp_stats(response)
        if mtp_stats:
            result_usage.update(mtp_stats)
        return content, result_usage

    def _mistral_completion(
        self, api_key, model, messages, parameters, timeout, attachments=None
    ):
        kwargs = self._provided_parameters(
            parameters,
            {
                "temperature": "temperature",
                "top_p": "top_p",
                "top_k": "top_k",
                "max_tokens": "max_tokens",
            },
        )
        if attachments:
            messages = self._openai_messages_with_attachments(messages, attachments)
        with self.mistral_factory(
            api_key=api_key,
            timeout_ms=int(timeout * 1000),
        ) as client:
            kwargs = self._supported_kwargs(client.chat.complete, kwargs)
            response = client.chat.complete(
                model=model,
                messages=messages,
                **kwargs,
            )
        content = self._message_text(response.choices[0].message.content)
        usage = response.usage
        return content, {
            "prompt_tokens": getattr(usage, "prompt_tokens", 0) if usage else 0,
            "completion_tokens": (
                getattr(usage, "completion_tokens", 0) if usage else 0
            ),
        }

    def _anthropic_completion(
        self, api_key, model, messages, parameters, timeout, attachments=None
    ):
        system_text, conversation = self._system_and_messages(messages)
        if attachments:
            conversation = self._anthropic_messages_with_attachments(conversation, attachments)
        kwargs = self._provided_parameters(
            parameters,
            {
                "temperature": "temperature",
                "top_p": "top_p",
            },
        )
        max_tokens = (
            parameters.get("max_tokens") if parameters else None
        )
        with self.anthropic_factory(
            api_key=api_key,
            timeout=timeout,
        ) as client:
            kwargs = self._supported_kwargs(client.messages.create, kwargs)
            response = client.messages.create(
                model=model,
                max_tokens=8192 if max_tokens is None else max_tokens,
                system=system_text,
                messages=conversation,
                **kwargs,
            )
        content = "".join(
            block.text
            for block in response.content
            if getattr(block, "type", None) == "text"
        )
        return content, {
            "prompt_tokens": getattr(response.usage, "input_tokens", 0),
            "completion_tokens": getattr(response.usage, "output_tokens", 0),
        }

    def _google_completion(
        self, api_key, model, messages, parameters, timeout, attachments=None
    ):
        system_text, input_steps, generation_config = (
            self._google_interaction_request(messages, parameters, attachments)
        )
        model = self._google_model_name(model)
        options = google_types.HttpOptions(
            api_version="v1beta",
            timeout=int(timeout * 1000),
        )
        kwargs = {
            "model": model,
            "input": input_steps,
            "generation_config": generation_config,
            "store": False,
        }
        if system_text:
            kwargs["system_instruction"] = system_text
        with self.google_factory(
            api_key=api_key,
            http_options=options,
        ) as client:
            response = client.interactions.create(**kwargs)
        usage = getattr(response, "usage", None)
        return str(getattr(response, "output_text", "") or ""), {
            "prompt_tokens": getattr(usage, "total_input_tokens", 0),
            "completion_tokens": getattr(usage, "total_output_tokens", 0),
        }

    def _openrouter_completion(
        self, api_key, model, messages, parameters, timeout, attachments=None
    ):
        kwargs = self._provided_parameters(
            parameters,
            {
                "temperature": "temperature",
                "top_p": "top_p",
                "top_k": "top_k",
                "max_tokens": "max_tokens",
            },
        )
        if attachments:
            messages = self._openai_messages_with_attachments(messages, attachments)
        with self.openrouter_factory(
            api_key=api_key,
            timeout_ms=int(timeout * 1000),
        ) as client:
            kwargs = self._supported_kwargs(client.chat.send, kwargs)
            response = client.chat.send(
                model=model,
                messages=messages,
                stream=False,
                **kwargs,
            )
        content = self._message_text(response.choices[0].message.content)
        usage = response.usage
        return content, {
            "prompt_tokens": getattr(usage, "prompt_tokens", 0) if usage else 0,
            "completion_tokens": (
                getattr(usage, "completion_tokens", 0) if usage else 0
            ),
        }

    def _xai_completion(
        self, api_key, model, messages, parameters, timeout, attachments=None
    ):
        factories = {
            "system": xai_system,
            "user": xai_user,
            "assistant": xai_assistant,
        }
        native_messages = [
            factories[message.get("role", "user")](
                str(message.get("content", ""))
            )
            for message in messages
            if message.get("role", "user") in factories
        ]
        kwargs = self._provided_parameters(
            parameters,
            {
                "temperature": "temperature",
                "top_p": "top_p",
                "max_tokens": "max_tokens",
            },
        )
        client = self.xai_factory(api_key=api_key, timeout=timeout)
        try:
            kwargs = self._supported_kwargs(client.chat.create, kwargs)
            chat = client.chat.create(
                model=model,
                messages=native_messages,
                **kwargs,
            )
            response = chat.sample()
        finally:
            client.close()
        usage = response.usage
        return str(response.content or ""), {
            "prompt_tokens": getattr(usage, "prompt_tokens", 0),
            "completion_tokens": getattr(usage, "completion_tokens", 0),
        }

    def chat_completion(
        self,
        spec,
        api_key,
        model,
        messages,
        base_url,
        parameters=None,
        timeout=300,
        extra_body=None,
        attachments=None,
        documents=None,
    ):
        """Send messages through the provider SDK and normalize the result."""
        try:
            if spec.sdk_client == "openai":
                return self._openai_completion(
                    spec,
                    api_key,
                    model,
                    messages,
                    parameters,
                    timeout,
                    base_url,
                    extra_body=extra_body,
                    attachments=attachments,
                    documents=documents,
                )
            if spec.sdk_client == "anthropic":
                return self._anthropic_completion(
                    api_key, model, messages, parameters, timeout, attachments=attachments
                )
            if spec.sdk_client == "google":
                return self._google_completion(
                    api_key, model, messages, parameters, timeout, attachments=attachments
                )
            if spec.sdk_client == "openrouter":
                return self._openrouter_completion(
                    api_key, model, messages, parameters, timeout, attachments=attachments
                )
            if spec.sdk_client == "mistral":
                return self._mistral_completion(
                    api_key, model, messages, parameters, timeout, attachments=attachments
                )
            if spec.sdk_client == "xai":
                return self._xai_completion(
                    api_key, model, messages, parameters, timeout, attachments=attachments
                )
        except SDK_ERRORS as error:
            if isinstance(error, openai.APITimeoutError):
                limit = f" after {int(timeout)}s" if isinstance(timeout, (int, float)) and timeout > 0 else ""
                raise ProviderValidationError(
                    f"{spec.display_name} model request timed out{limit}"
                ) from error
            status = self._error_status(error)
            suffix = self._status_suffix(status)
            raise ProviderValidationError(
                f"{spec.display_name} model request failed{suffix}"
            ) from error
        raise ProviderValidationError("A valid provider SDK is required")


class ProviderCatalogClient:
    """Read model catalogs through provider-supported Python clients."""

    def __init__(self, sdk_client=None):
        self.sdk_client = sdk_client or ProviderSdkClient()

    @staticmethod
    def models_url(server_address, port_value):
        """Validate an address and build its model-catalog URL."""
        if not server_address or not str(port_value):
            raise ProviderValidationError("Server address and port are required")
        port = int(port_value)
        if not 1 <= port <= 65535:
            raise ProviderValidationError("Port must be between 1 and 65535")

        if "://" not in server_address:
            server_address = f"http://{server_address}"
        parsed = urllib.parse.urlsplit(server_address)
        if parsed.scheme not in {"http", "https"} or not parsed.hostname:
            raise ProviderValidationError("Use a valid HTTP or HTTPS server address")

        hostname = parsed.hostname
        if ":" in hostname:
            hostname = f"[{hostname}]"
        default_port = (parsed.scheme == "https" and port == 443) or (
            parsed.scheme == "http" and port == 80
        )
        authority = hostname if default_port else f"{hostname}:{port}"
        base_path = parsed.path.rstrip("/")
        models_path = f"{base_path}/models" if base_path else "/v1/models"
        return urllib.parse.urlunsplit((parsed.scheme, authority, models_path, "", ""))

    def fetch_catalog(
        self,
        server_address,
        port_value,
        timeout=5,
        api_key=None,
        provider=None,
        catalog_address=None,
        provider_spec=None,
    ):
        """Return normalized model entries reported by a provider SDK."""
        spec = provider_spec or PROVIDER_SPECS.get(provider)
        if not spec or not spec.sdk_client:
            raise ProviderValidationError("A valid provider SDK is required")
        models_url = self.models_url(
            catalog_address or server_address,
            port_value,
        )
        base_url = models_url[: -len("/models")]
        return self.sdk_client.fetch_catalog(
            spec,
            api_key,
            timeout,
            base_url,
        )

    @staticmethod
    def api_base_url(server_address, port_value):
        """Build the API root consumed by OpenAI-compatible SDK clients."""
        models_url = ProviderCatalogClient.models_url(server_address, port_value)
        return models_url[: -len("/models")]


class ModelProviderService:
    """Coordinate provider rules, catalog access, and SQLite persistence."""

    SPECULATIVE_RUNTIME_TYPES = {
        "draft-mtp": "mtp",
        "draft-dflash": "dflash",
        "draft-dflash2": "dflash2",
        "draft-eagle3": "eagle3",
        "draft-dspark": "dspark",
        "draft-lilicorr": "lilicorr",
        "ngram-simple": "ngram-simple",
        "ngram-map-k": "ngram-map-k",
        "ngram-map-k4v": "ngram-map-k4v",
        "ngram-mod": "ngram-mod",
        "ngram-cache": "ngram-cache",
    }
    SPECULATIVE_TYPES = frozenset(SPECULATIVE_RUNTIME_TYPES.values())
    NGRAM_SPECULATIVE_TYPES = frozenset(
        value for value in SPECULATIVE_TYPES if value.startswith("ngram-")
    )

    def __init__(
        self,
        catalog_client=None,
        model_repository=None,
        parameter_repository=None,
        average_speed_repository=None,
        model_quality_repository=None,
        opencode_runtime_client=None,
        cli_runtime_client=None,
    ):
        self.catalog_client = catalog_client or ProviderCatalogClient()
        self.models = model_repository or MODEL_CONFIGURATIONS
        self.parameters = parameter_repository or MODEL_PARAMETERS
        self.average_speeds = average_speed_repository or AVERAGE_SPEEDS
        self.model_quality = model_quality_repository or MODEL_QUALITY
        self.opencode_runtime = opencode_runtime_client or OpenCodeRuntimeClient()
        self.cli_runtime = cli_runtime_client or ProviderCliRuntime(
            opencode_client=self.opencode_runtime
        )

    def _uses_cli_runtime(self, provider, configuration):
        """Return whether this request uses a supported local CLI transport."""
        return bool(
            configuration.get("via_cli")
            and self.cli_runtime.supports(provider)
        )

    def _cli_runtime_completion(
        self,
        provider,
        model,
        messages,
        timeout,
        attachments=None,
        documents=None,
    ):
        """Run a model through its constrained local command-line client."""
        if attachments or documents:
            raise ProviderValidationError(
                "CLI mode does not support Cairnmark attachments"
            )
        try:
            return self.cli_runtime.complete(
                provider,
                model,
                messages,
                timeout=timeout,
            )
        except CliRuntimeError as error:
            raise ProviderValidationError(str(error)) from error

    def _model_profile_key(self, provider, model_name=None):
        if provider == "llama.cpp":
            profile = self.detect_ctx_profile(provider, model_name)
            if isinstance(profile, dict):
                return profile.get("key")
        return None

    def record_response_speed(
        self,
        provider,
        model_name,
        response_time,
        output_tokens,
        profile_key=None,
    ):
        """Record one completed response for model-speed presentation."""
        if profile_key is None:
            profile_key = self._model_profile_key(provider, model_name)
        return self.average_speeds.record(
            provider,
            model_name,
            response_time,
            output_tokens,
            profile_key=profile_key,
        )

    def reply_speed_meter(
        self,
        provider,
        model_name,
        response_time,
        output_tokens,
        *,
        used_tools=None,
        is_error=False,
        cold_start=False,
        subtract_current=False,
        profile_key=None,
    ):
        """Return per-reply speed meter data for one assistant response."""
        if profile_key is None:
            profile_key = self._model_profile_key(provider, model_name)
        meter = getattr(self.average_speeds, "reply_meter", None)
        if not callable(meter):
            return {}
        return meter(
            provider,
            model_name,
            response_time,
            output_tokens,
            used_tools=used_tools,
            is_error=is_error,
            cold_start=cold_start,
            subtract_current=subtract_current,
            profile_key=profile_key,
        )

    def model_speed(self, provider, model_name, profile_key=None):
        """Return optional average-speed metadata for one model."""
        if profile_key is None:
            profile_key = self._model_profile_key(provider, model_name)
        return self.average_speeds.for_model(provider, model_name, profile_key=profile_key)

    def model_quality_stats(self, provider, model_name, profile_key=None):
        """Return optional quality metadata for one model."""
        if profile_key is None:
            profile_key = self._model_profile_key(provider, model_name)
        stats = self.model_quality.for_model(model_name, provider=provider, profile_key=profile_key)
        if not stats:
            return None
        return {
            "quality_votes": stats["votes"],
            "quality_score": stats["quality_score"],
            "quality_level": stats["quality_level"],
            "quality_average": stats["average"],
        }

    def spec(self, provider):
        """Return a supported provider definition."""
        declared = PROVIDER_SPECS.get(provider)
        if declared is not None:
            return declared
        configuration = self.models.provider(provider)
        if configuration and configuration.get("custom"):
            return self._custom_provider_spec(
                provider,
                configuration["display_name"],
            )
        raise ProviderValidationError("A valid provider is required")

    def provider_label(self, provider):
        """Return the user-facing label for a provider name."""
        try:
            return self.spec(provider).display_name
        except ProviderValidationError:
            return provider

    @staticmethod
    def _custom_provider_spec(provider, display_name):
        """Build OpenAI-compatible rules for one saved custom provider."""
        return ProviderSpec(
            provider,
            display_name,
            supports_api_key=True,
            local=True,
            sdk_client="openai",
        )

    def _custom_provider_identity(self, raw_name):
        """Validate a new custom name and return its stable storage key."""
        display_name = " ".join(str(raw_name or "").split())
        if not display_name or len(display_name) > 80:
            raise ProviderValidationError(
                "Provider name is required and must be 80 characters or fewer"
            )
        reserved_names = {
            value.casefold()
            for spec in PROVIDER_SPECS.values()
            for value in (spec.name, spec.display_name)
        }
        if display_name.casefold() in reserved_names:
            raise ProviderValidationError(
                "Choose a provider name that is not already built in"
            )
        slug = re.sub(r"[^\w]+", "-", display_name.casefold()).strip("-_")
        if not slug:
            raise ProviderValidationError(
                "Provider name must contain letters or numbers"
            )
        provider = f"custom:{slug}"
        if self.models.provider(provider):
            raise ProviderValidationError(
                "A custom provider with this name already exists"
            )
        return provider, display_name

    def custom_providers(self):
        """Return saved custom-provider identities for setup-page rendering."""
        return self.models.custom_providers()

    def setup_selection(self):
        """Return the saved setup-page provider filter when it remains valid."""
        provider = self.models.setup_selection()
        if provider == "all":
            return provider
        try:
            self.spec(provider)
        except ProviderValidationError:
            return "all"
        return provider

    def save_setup_selection(self, provider):
        """Validate and persist the setup-page provider filter."""
        if provider != "all":
            self.spec(provider)
        self.models.setup_selection(provider)
        return provider

    def model_selector_filter(self, page="all"):
        """Return the saved model-selector provider filter when valid."""
        provider = self.models.model_selector_filter(page)
        active = {entry["provider"] for entry in self.active_models()}
        if provider != "all" and provider not in active:
            return "all"
        return provider

    def save_model_selector_filter(self, page, provider):
        """Validate and persist the model-selector provider filter."""
        page = str(page or "all").strip() or "all"
        provider = str(provider or "all").strip()
        if provider != "all":
            active = {entry["provider"] for entry in self.active_models()}
            if provider not in active:
                raise ProviderValidationError(
                    "A valid online provider is required"
                )
        self.models.model_selector_filter(page, provider)

    def model_selector_model(self, page, active_models=None):
        """Return a saved page model only while that model remains active."""
        saved = self.models.model_selector_model(page)
        entries = self.active_models() if active_models is None else active_models
        active = {
            f"{entry['provider']}::{entry['model']}"
            for entry in entries
        }
        return saved if saved in active else ""

    def save_model_selector_model(self, page, model_spec):
        """Validate and persist the active model selected on one page."""
        value = str(model_spec or "").strip()
        active = {
            f"{entry['provider']}::{entry['model']}"
            for entry in self.active_models()
        }
        if not value or value not in active:
            raise ProviderValidationError("Select an active model.")
        self.models.model_selector_model(page, value)
        return value
        return provider

    def saved_provider_overview(self, provider):
        """Return persisted connection and model counts for setup-page views."""
        self.spec(provider)
        return {
            "configuration": self.models.provider(provider),
            "summary": self.models.summary(provider),
        }

    def resolve_online_model(self, model_spec):
        """Validate a provider/model selector and require live reachability."""
        value = str(model_spec or "").strip()
        if "::" not in value:
            raise ProviderValidationError("Model is required.")
        provider, model = value.split("::", 1)
        if not provider or not model:
            raise ProviderValidationError("Model is required.")
        self.spec(provider)
        configuration = self.models.provider(provider)
        if configuration and self._uses_cli_runtime(provider, configuration):
            active_models = {
                entry["model"]
                for entry in self.active_models()
                if entry["provider"] == provider
            }
            if model not in active_models:
                raise ProviderValidationError(
                    "Select an enabled CLI model."
                )
            if not self.cli_runtime.is_available(provider):
                raise ProviderOfflineError("Provider CLI is unavailable.")
            return provider, model
        if not self.is_online(provider):
            raise ProviderOfflineError("The selected model server is offline.")
        return provider, model

    def _selector_entry(self, provider, model_name, size_gb=None):
        """Build one active-model selector entry with its size marker."""
        try:
            spec = self.spec(provider)
        except ProviderValidationError:
            spec = None
        display_name = spec.display_name if spec else provider
        displayed_model = (
            model_display_name(spec, model_name) if spec else model_name
        )
        configuration = self.models.provider(provider)
        cli_mode = bool(
            configuration
            and self._uses_cli_runtime(provider, configuration)
        )
        if cli_mode:
            display_name = self.cli_runtime.label(provider)
            if model_name == CLI_DEFAULT_MODEL:
                displayed_model = "Client-configured default"
        label = f"{display_name}::{displayed_model}"
        if not cli_mode and spec is not None and not spec.local:
            label = f"{label} (API)"
        elif not cli_mode and size_gb is not None:
            label = f"{label} ({size_gb} GB)"
        entry = {
            "provider": provider,
            "provider_label": display_name,
            "model": model_name,
            "size_gb": size_gb,
            "label": label,
        }
        saved = self.parameters.value(f"{provider}::{model_name}")
        if isinstance(saved, dict) and provider != "llama.cpp":
            modalities = ModelProviderService._display_field(
                saved, "modalities"
            )
            if modalities:
                entry["modalities"] = modalities
            caps = ModelProviderService._display_field(
                saved, "chat_template_caps"
            )
            if caps:
                entry["chat_template_caps"] = caps
            languages = ModelProviderService._display_languages(saved)
            if languages:
                entry["languages"] = languages
            moe = self._display_moe(saved)
            if moe > 0:
                entry["moe"] = moe
            if self._display_mtp(saved):
                entry["mtp"] = True
                entry["speculative_type"] = self._display_speculative_type(saved)
        return entry

    def active_models(self):
        """Return enabled provider models ready for selection.

        Saved model switches come from the database. Providers that report
        one live model (vLLM) contribute that model only while the provider
        is enabled and its server is reachable.
        """
        models = []
        for configuration in self.models.active():
            models.append(
                self._selector_entry(
                    configuration["provider"],
                    configuration["model"],
                    configuration.get("size_gb"),
                )
            )
        for provider, spec in PROVIDER_SPECS.items():
            if not spec.single_live_model:
                continue
            live_model = self._live_single_model(provider)
            if live_model:
                models.append(
                    self._selector_entry(
                        provider,
                        live_model["model"],
                        live_model.get("size_gb"),
                    )
                )
        llama_models_data = None
        if any(entry.get("provider") == "llama.cpp" for entry in models):
            llama_models_data = self._llama_models_data("llama.cpp")
        statistics = self.average_speeds.statistics()
        for entry in models:
            profile_key = None
            saved_params = self.parameters.value(f"{entry.get('provider')}::{entry.get('model')}")
            params_saved = self._has_saved_params(saved_params)
            if entry.get("provider") == "llama.cpp" and isinstance(llama_models_data, list):
                model_name = str(entry.get("model") or "")
                ctx_profile = self._llama_profile_from_models_data(llama_models_data, model_name)
                ctx_mode = ctx_profile.get("key") if isinstance(ctx_profile, dict) else None
                profile_key = ctx_mode
                cap_source = {}
                if ctx_mode and isinstance(saved_params, dict):
                    profiles = saved_params.get("n_ctx_profiles")
                    profile = profiles.get(ctx_mode) if isinstance(profiles, dict) else None
                    caps = profile.get("capabilities") if isinstance(profile, dict) else None
                    if isinstance(caps, dict):
                        cap_source = caps
                stale_caps = {"modalities", "chat_template_caps", "languages", "moe", "mtp", "speculative_type"}
                if isinstance(saved_params, dict) and stale_caps.intersection(saved_params.keys()):
                    cleaned = {key: value for key, value in saved_params.items() if key not in stale_caps}
                    saved_params = cleaned
                    self.parameters.value(f"{entry.get('provider')}::{entry.get('model')}", cleaned)
                if cap_source:
                    modalities = ModelProviderService._display_field(cap_source, "modalities")
                    if modalities:
                        entry["modalities"] = modalities
                    else:
                        entry.pop("modalities", None)
                    caps_field = ModelProviderService._display_field(cap_source, "chat_template_caps")
                    if caps_field:
                        entry["chat_template_caps"] = caps_field
                    else:
                        entry.pop("chat_template_caps", None)
                    languages = ModelProviderService._display_languages(cap_source)
                    if languages:
                        entry["languages"] = languages
                    else:
                        entry.pop("languages", None)
                    moe = self._display_moe(cap_source)
                    if moe > 0:
                        entry["moe"] = moe
                    else:
                        entry.pop("moe", None)
                    if self._display_mtp(cap_source):
                        entry["mtp"] = True
                        entry["speculative_type"] = self._display_speculative_type(cap_source)
                    else:
                        entry.pop("mtp", None)
                        entry.pop("speculative_type", None)
                else:
                    for key in ("modalities", "chat_template_caps", "languages", "moe", "mtp", "speculative_type"):
                        entry.pop(key, None)
                if ctx_mode:
                    # Per-preset: params must be read for this startup preset hash.
                    params_saved = self._has_saved_params(saved_params) and self._display_n_ctx(saved_params, ctx_mode) is not None
                    if isinstance(saved_params, dict):
                        invalid_profiles = saved_params.get("invalid_ctx_profiles")
                        invalid_entry = invalid_profiles.get(ctx_mode) if isinstance(invalid_profiles, dict) else None
                        if invalid_entry:
                            entry["setup_invalid"] = True
                            entry["setup_invalid_message"] = (
                                str(invalid_entry.get("message"))
                                if isinstance(invalid_entry, dict) and invalid_entry.get("message")
                                else "Model failed to load for current llama.cpp startup preset."
                            )
                else:
                    params_saved = False
            entry["params_saved"] = params_saved
            speed_key = f"{entry['provider']}::{entry['model']}"
            if profile_key:
                speed_key = f"{speed_key}::{profile_key}"
            speed = statistics.get(speed_key)
            if speed:
                entry.update(speed)
            quality = self.model_quality.for_model(
                entry["model"], provider=entry["provider"], profile_key=profile_key
            )
            if quality:
                entry["quality_votes"] = quality["votes"]
                entry["quality_score"] = quality["quality_score"]
                entry["quality_level"] = quality["quality_level"]
                entry["quality_average"] = quality["average"]
        return models

    @staticmethod
    def _sampled_model_file_hash(path):
        """Fingerprint a large local model without hashing every weight byte."""
        sample_size = 1024 * 1024
        digest = hashlib.sha256()
        stat = path.stat()
        digest.update(str(stat.st_size).encode("ascii"))
        with path.open("rb") as model_file:
            digest.update(model_file.read(sample_size))
            if stat.st_size > sample_size:
                model_file.seek(max(0, stat.st_size - sample_size))
                digest.update(model_file.read(sample_size))
        return digest.hexdigest(), stat

    def model_identity(self, provider, model):
        """Return reproducible provider identity and local file provenance."""
        identifier = hashlib.sha256(
            json.dumps(
                {"provider": provider, "model": model},
                separators=(",", ":"),
                sort_keys=True,
            ).encode("utf-8")
        ).hexdigest()
        identity = {
            "provider": provider,
            "model": model,
            "model_hash": identifier,
            "model_hash_kind": "provider_model_identifier_sha256",
        }
        if provider not in {"llama.cpp", "vllm"}:
            return identity
        saved = self.parameters.value(f"{provider}::{model}")
        raw_path = saved.get("model_path") if isinstance(saved, dict) else None
        if not raw_path:
            return identity
        try:
            path = Path(str(raw_path)).resolve()
            if not path.is_file():
                return identity
            sampled_hash, stat = self._sampled_model_file_hash(path)
        except OSError:
            return identity
        identity.update(
            {
                "model_file_name": path.name,
                "model_file_size": stat.st_size,
                "model_file_mtime_ns": stat.st_mtime_ns,
                "model_file_hash": sampled_hash,
                "model_file_hash_kind": "sha256_size_first_last_1mib",
            }
        )
        return identity

    def _live_single_model(self, provider):
        """Return the live model entry of an enabled single-model provider."""
        configuration = self.models.provider(provider)
        if not configuration or not configuration.get("enabled"):
            return None
        try:
            live_models = self._fetch_catalog(provider, configuration, timeout=2)
        except CATALOG_ERRORS:
            return None
        if len(live_models) != 1:
            return None
        entry = live_models[0]
        return {
            "model": self.model_name(entry),
            "size_gb": entry.get("size_gb") if isinstance(entry, dict) else None,
        }

    @staticmethod
    def model_name(model):
        """Return a stable display name from a provider response."""
        if isinstance(model, str):
            return model
        if isinstance(model, dict):
            return str(model.get("id") or model.get("name") or "Unknown model")
        return str(model)

    def connection(self, provider, data=None, spec=None):
        """Resolve and validate a submitted or saved provider connection."""
        spec = spec or self.spec(provider)
        data = data or {}
        saved = (
            None
            if provider == CUSTOM_PROVIDER_SENTINEL
            else self.models.provider(provider)
        )
        if spec.fixed_endpoint:
            submitted_key = str(data.get("api_key", "")).strip()
            api_key = submitted_key or (saved["api_key"] if saved else None)
            address = spec.fixed_endpoint
            port = spec.fixed_port
        else:
            address = str(data.get("ip", "")).strip()
            port = data.get("port", "")
            submitted_key = str(data.get("api_key", "")).strip()
            api_key = (
                submitted_key or (saved["api_key"] if saved else None)
                if spec.supports_api_key
                else None
            )

        if spec.requires_api_key and not api_key:
            raise ProviderValidationError(
                f"Enter a {spec.display_name} API key first"
            )
        normalized_key = str(api_key or "").lower()
        if any(
            normalized_key.startswith(prefix.lower())
            for prefix in spec.rejected_api_key_prefixes
        ):
            raise ProviderValidationError(spec.rejected_api_key_message)
        self.catalog_client.models_url(address, port)
        return {"ip": address, "port": int(port), "api_key": api_key}

    def saved_connection(self, provider):
        """Return saved credentials with the current provider endpoint metadata."""
        spec = self.spec(provider)
        configuration = self.models.provider(provider)
        if not configuration:
            return None
        if not spec.fixed_endpoint:
            return configuration
        return {
            **configuration,
            "ip": spec.fixed_endpoint,
            "port": spec.fixed_port,
        }

    def _fetch_catalog(self, provider, connection, timeout=5, spec=None):
        """Fetch a catalog using the provider's discovery endpoint and headers."""
        spec = spec or self.spec(provider)
        return self.catalog_client.fetch_catalog(
            connection["ip"],
            connection["port"],
            timeout=timeout,
            api_key=connection.get("api_key"),
            provider=provider,
            catalog_address=spec.catalog_endpoint,
            provider_spec=spec,
        )

    def _enrich_catalog_entry(self, provider, entry):
        """Add saved local model properties used by model selectors/catalog UI."""
        if not isinstance(entry, dict):
            return entry
        model_name = self.model_name(entry)
        if not model_name:
            return entry
        saved = self.parameters.value(f"{provider}::{model_name}")
        if not isinstance(saved, dict):
            return entry
        if not entry.get("modalities"):
            modalities = ModelProviderService._display_field(saved, "modalities")
            if modalities:
                entry["modalities"] = modalities
        if not entry.get("chat_template_caps"):
            caps = ModelProviderService._display_field(saved, "chat_template_caps")
            if caps:
                entry["chat_template_caps"] = caps
        if not entry.get("languages"):
            languages = ModelProviderService._display_languages(saved)
            if languages:
                entry["languages"] = languages
        if not entry.get("moe"):
            moe = self._display_moe(saved)
            if moe > 0:
                entry["moe"] = moe
        if not entry.get("mtp") and self._display_mtp(saved):
            entry["mtp"] = True
            entry.setdefault("speculative_type", self._display_speculative_type(saved))
        return entry

    def fetch_models(self, provider, data):
        """Read a live model catalog without changing saved data."""
        if data.get("via_cli") is True and self.cli_runtime.supports(provider):
            try:
                models = self.cli_runtime.list_models(provider)
            except CliRuntimeError as error:
                raise ProviderCatalogError(str(error)) from error
        else:
            spec = None
            if provider == CUSTOM_PROVIDER_SENTINEL:
                custom_provider, display_name = self._custom_provider_identity(
                    data.get("provider_name")
                )
                spec = self._custom_provider_spec(custom_provider, display_name)
            connection = self.connection(provider, data, spec=spec)
            models = self._fetch_catalog(provider, connection, spec=spec)
        if isinstance(models, list):
            return [self._enrich_catalog_entry(provider, model) for model in models]
        return models

    @staticmethod
    def _catalog_sizes(live_models):
        """Map discovered model names to their reported size in GB."""
        return {
            ModelProviderService.model_name(entry): entry["size_gb"]
            for entry in live_models
            if isinstance(entry, dict) and entry.get("size_gb") is not None
        }

    def _backfill_sizes(self, provider, live_models):
        """Persist sizes discovered from a live catalog for saved models.

        Rows saved before sizes were stored keep their enabled state; only a
        missing size is filled in, so no configuration re-save is required.
        """
        discovered = self._catalog_sizes(live_models)
        if not discovered:
            return
        saved = self.models.models(provider)
        changed = False
        merged = []
        for model in saved:
            size_gb = discovered.get(model["name"])
            if size_gb is not None and size_gb != model.get("size_gb"):
                model = {**model, "size_gb": size_gb}
                changed = True
            merged.append(model)
        if changed:
            self.models.models(provider, merged)

    def _models_with_sizes(
        self,
        provider,
        connection,
        models,
        timeout=5,
        spec=None,
    ):
        """Attach authoritative sizes to submitted models for a local provider.

        The catalog is read again so the stored size matches the served file.
        When the server is unreachable the previously saved sizes are reused.
        """
        sizes = {
            model["name"]: model["size_gb"]
            for model in self.models.models(provider)
            if model.get("size_gb") is not None
        }
        try:
            live_models = self._fetch_catalog(
                provider,
                connection,
                timeout=timeout,
                spec=spec,
            )
        except CATALOG_ERRORS:
            live_models = []
        sizes.update(self._catalog_sizes(live_models))
        return [
            {
                **model,
                "size_gb": sizes.get(
                    str(model.get("id") or model.get("name", ""))
                ),
            }
            for model in models
        ]

    def save_configuration(self, provider, data):
        """Validate and persist one provider configuration."""
        custom_display_name = None
        if provider == CUSTOM_PROVIDER_SENTINEL:
            provider, custom_display_name = self._custom_provider_identity(
                data.get("provider_name")
            )
            spec = self._custom_provider_spec(provider, custom_display_name)
        else:
            spec = self.spec(provider)
        models = data.get("models")
        if not isinstance(models, list):
            raise ProviderValidationError("Models must be a list")
        if any(not isinstance(model, dict) for model in models):
            raise ProviderValidationError("Every model must be an object")
        cli_mode = bool(
            data.get("via_cli") is True
            and self.cli_runtime.supports(provider)
        )
        if cli_mode:
            if not self.cli_runtime.is_available(provider):
                raise ProviderValidationError("Provider CLI is unavailable")
            try:
                available_cli_models = {
                    str(entry["id"])
                    for entry in self.cli_runtime.list_models(provider)
                }
            except CliRuntimeError as error:
                raise ProviderCatalogError(str(error)) from error
            submitted_cli_models = {
                str(model.get("id") or model.get("name") or "")
                for model in models
            }
            if not submitted_cli_models.issubset(available_cli_models):
                raise ProviderValidationError(
                    "Read the CLI model catalog again"
                )
            saved = self.models.provider(provider)
            connection = {
                "ip": spec.fixed_endpoint,
                "port": spec.fixed_port,
                "api_key": saved.get("api_key") if saved else None,
            }
        else:
            connection = self.connection(provider, data, spec=spec)

        live_models = None
        if not cli_mode and (spec.single_live_model or spec.requires_api_key):
            live_models = self._fetch_catalog(provider, connection)

        model_name = None
        if spec.single_live_model:
            if len(live_models) != 1:
                raise ProviderValidationError(
                    "vLLM must report exactly one loaded model"
                )
            model_name = self.model_name(live_models[0])
            self.models.models(provider, [])
            summary = {"total": 1, "enabled": 1}
        else:
            if not models:
                raise ProviderValidationError("Read and select models first")
            if spec.local:
                models = self._models_with_sizes(
                    provider,
                    connection,
                    models,
                    spec=spec,
                )
            else:
                models = [{**model, "size_gb": None} for model in models]
            self.models.models(provider, models)
            summary = self.models.summary(provider)

        self.models.provider(
            provider,
            {
                "ip": connection["ip"],
                "port": connection["port"],
                "api_key": connection["api_key"],
                "display_name": custom_display_name,
                "custom": custom_display_name is not None,
            },
        )
        if self.cli_runtime.supports(provider):
            self.models.set_via_cli(provider, cli_mode)
        configuration = self.saved_connection(provider)
        return {
            "message": "Model configuration saved successfully",
            "models_count": summary["total"],
            "enabled_count": summary["enabled"],
            "model_name": model_name,
            "provider_enabled": configuration["enabled"],
            "via_cli": bool(configuration.get("via_cli")),
            "has_api_key": bool(configuration.get("api_key")),
            "provider": provider,
        }

    def load_configuration(self, provider):
        """Return browser-safe saved state for one provider."""
        spec = self.spec(provider)
        configuration = self.models.provider(provider)
        models = (
            []
            if spec is not None and spec.single_live_model
            else self.models.models(provider)
        )
        if (
            spec is not None
            and spec.local
            and configuration
            and not configuration.get("custom")
            and any(model.get("size_gb") is None for model in models)
        ):
            merged = self._models_with_sizes(
                provider,
                configuration,
                models,
                timeout=10,
            )
            if any(
                updated.get("size_gb") != saved.get("size_gb")
                for updated, saved in zip(merged, models)
            ):
                self.models.models(provider, merged)
            models = merged
        if configuration and configuration.get("custom"):
            models = [
                {
                    **model,
                    "id": model["name"],
                    "name": model_display_name(spec, model["name"]),
                }
                for model in models
            ]
        else:
            models = self._attach_saved_capabilities(provider, models)
        via_cli = bool(configuration and configuration.get("via_cli"))
        if via_cli:
            models = [
                {
                    **model,
                    "id": CLI_DEFAULT_MODEL,
                    "name": "Client-configured default",
                }
                if model.get("name") == CLI_DEFAULT_MODEL
                else model
                for model in models
            ]
        if provider == "llama.cpp" and not via_cli:
            llama_models_data = self._llama_models_data("llama.cpp")
            annotated = []
            for model in models:
                model_name = str(model.get("name") or model.get("id") or "")
                invalid = False
                invalid_message = None
                ctx_mode = None
                if isinstance(llama_models_data, list) and model_name:
                    ctx_profile = self._llama_profile_from_models_data(llama_models_data, model_name)
                    ctx_mode = ctx_profile.get("key") if isinstance(ctx_profile, dict) else None
                if ctx_mode and model_name:
                    saved_params = self.parameters.value(f"{provider}::{model_name}")
                    if isinstance(saved_params, dict):
                        invalid_profiles = saved_params.get("invalid_ctx_profiles")
                        if isinstance(invalid_profiles, dict):
                            entry = invalid_profiles.get(ctx_mode)
                            if isinstance(entry, dict):
                                invalid = True
                                invalid_message = str(entry.get("message") or "Model failed to load for current llama.cpp startup preset.")
                            elif entry:
                                invalid = True
                                invalid_message = "Model failed to load for current llama.cpp startup preset."
                annotated.append({
                    **model,
                    "setup_invalid": invalid,
                    "setup_invalid_message": invalid_message,
                })
            models = annotated
        summary = self.models.summary(provider)
        cli_available = bool(
            self.cli_runtime.supports(provider)
            and self.cli_runtime.is_available(provider)
        )
        return {
            "models": models,
            "models_count": summary["total"],
            "enabled_count": summary["enabled"],
            "ip": configuration["ip"] if configuration else None,
            "port": configuration["port"] if configuration else None,
            "provider_enabled": (configuration["enabled"] if configuration else False),
            "via_cli": via_cli,
            "cli_available": cli_available,
            "has_api_key": bool(configuration and configuration.get("api_key")),
            "provider": provider,
        }

    @staticmethod
    def _llama_ctx_mode_label(args):
        """Return the llama.cpp context mode label from runtime args."""
        if not isinstance(args, list):
            return "preset"
        index = 0
        while index < len(args):
            token = str(args[index])
            if token == "--ctx-size" and index + 1 < len(args):
                return "n_ctx"
            if token == "--fit" and index + 1 < len(args):
                value = str(args[index + 1]).strip().lower()
                if value == "on":
                    return "fit_on"
                if value == "off":
                    return "fit_off"
            index += 1
        return "preset"

    @staticmethod
    def _normalize_profile_text(value):
        if value is None:
            return ""
        text = str(value).replace("\r\n", "\n").replace("\r", "\n").strip()
        return text

    @staticmethod
    def _positive_int(value):
        if isinstance(value, bool):
            return None
        if isinstance(value, (int, float)):
            parsed = int(value)
            return parsed if parsed > 0 else None
        if isinstance(value, str) and value.strip():
            try:
                parsed = int(float(value.strip()))
            except ValueError:
                return None
            return parsed if parsed > 0 else None
        return None

    @classmethod
    def _llama_profile_info(cls, entry, status, args):
        """Build a stable profile key and display info for llama.cpp startup preset."""
        candidates = []
        if isinstance(entry, dict):
            candidates.append(entry.get("preset"))
        if isinstance(status, dict):
            candidates.append(status.get("preset"))
            value = status.get("value")
            if isinstance(value, dict):
                candidates.append(value.get("preset"))
            elif isinstance(value, str):
                candidates.append(value)
        preset = next(
            (cls._normalize_profile_text(item) for item in candidates if cls._normalize_profile_text(item)),
            "",
        )
        if preset:
            source = preset
        elif isinstance(args, list) and args:
            source = "\n".join(str(item) for item in args)
        else:
            return None

        profile_hash = hashlib.sha256(source.encode("utf-8")).hexdigest()[:12]
        label = cls._llama_ctx_mode_label(args)
        max_n_ctx = None
        if isinstance(entry, dict):
            max_n_ctx = cls._positive_int(entry.get("context_length"))
            if max_n_ctx is None:
                meta = entry.get("meta") if isinstance(entry.get("meta"), dict) else {}
                max_n_ctx = cls._positive_int(meta.get("n_ctx_train"))
        return {
            "key": f"{label}::{profile_hash}",
            "label": label,
            "hash": profile_hash,
            "preset": source,
            "max_n_ctx": max_n_ctx,
        }

    def _llama_profile_from_models_data(self, data, model=None):
        if not isinstance(data, list) or not data:
            return None
        entry = None
        if model:
            for item in data:
                if not isinstance(item, dict):
                    continue
                item_id = str(item.get("id") or item.get("model") or item.get("name") or "")
                if item_id == str(model):
                    entry = item
                    break
        if entry is None:
            for item in data:
                if not isinstance(item, dict):
                    continue
                status = item.get("status")
                if isinstance(status, dict) and (isinstance(status.get("args"), list) or status.get("preset") or status.get("value")):
                    entry = item
                    break
        if entry is None:
            first = data[0]
            entry = first if isinstance(first, dict) else None
        if not isinstance(entry, dict):
            return None
        status = entry.get("status") if isinstance(entry.get("status"), dict) else {}
        args = status.get("args")
        if not isinstance(args, list):
            args = []
        return self._llama_profile_info(entry, status, args)

    def _llama_models_data(self, provider):
        if provider != "llama.cpp":
            return None
        try:
            configuration = self.models.provider(provider)
        except Exception:
            return None
        if not configuration:
            return None
        ip = (configuration.get("ip") or "").rstrip("/")
        port = configuration.get("port")
        if not ip or not port:
            return None
        try:
            with urllib.request.urlopen(f"{ip}:{port}/models", timeout=5) as response:
                payload = json.loads(response.read().decode("utf-8"))
        except Exception:
            return None
        data = payload.get("data") if isinstance(payload, dict) else None
        return data if isinstance(data, list) else None

    def detect_ctx_profile(self, provider, model=None):
        """Detect the llama.cpp context profile for the active startup preset."""
        data = self._llama_models_data(provider)
        return self._llama_profile_from_models_data(data, model)

    def detect_ctx_mode(self, provider, model=None):
        """Detect the llama.cpp context profile key for the active startup preset."""
        profile = self.detect_ctx_profile(provider, model)
        if isinstance(profile, dict):
            return profile.get("key")
        return None

    def active_llama_profiles(self):
        """Return active llama.cpp preset profile keys keyed by model id."""
        data = self._llama_models_data("llama.cpp")
        if not isinstance(data, list):
            return {}
        active = {}
        for entry in data:
            if not isinstance(entry, dict):
                continue
            model_id = str(
                entry.get("id") or entry.get("model") or entry.get("name") or ""
            ).strip()
            if not model_id:
                continue
            status = entry.get("status") if isinstance(entry.get("status"), dict) else {}
            args = status.get("args") if isinstance(status.get("args"), list) else []
            profile = self._llama_profile_info(entry, status, args)
            if isinstance(profile, dict) and profile.get("key"):
                active[model_id] = profile["key"]
        return active

    def check_props_available(self, provider):
        """Quickly check whether a local provider exposes the props endpoint."""
        if provider not in ("llama.cpp", "vllm"):
            return False
        configuration = self.models.provider(provider)
        if not configuration:
            return False
        ip = (configuration.get("ip") or "").rstrip("/")
        port = configuration.get("port")
        if not ip or not port:
            return False
        url = f"{ip}:{port}/props"
        try:
            with urllib.request.urlopen(url, timeout=5) as response:
                return response.status == 200
        except Exception:
            return False

    def fetch_model_params(self, provider, model):
        """Return cached defaults, otherwise read them from the local model."""
        parameter_key = f"{provider}::{model}"
        if provider not in ("llama.cpp", "vllm"):
            self.spec(provider)
            saved = self.parameters.value(parameter_key)
            tier = "Free"
            if isinstance(saved, dict) and saved.get("tier"):
                tier = str(saved.get("tier"))
            ctx_mode = f"API::{tier}"
            return {
                "params": {},
                "modalities": ModelProviderService._display_field(
                    saved, "modalities"
                ),
                "chat_template_caps": ModelProviderService._display_field(
                    saved, "chat_template_caps"
                ),
                "n_ctx": ModelProviderService._display_n_ctx(saved, ctx_mode),
                "ctx_mode": ctx_mode,
                "tier": tier,
                "moe": 0,
                "mtp": False,
                "speculative_type": "",
                "source": "database",
            }
        ctx_profile = (
            self.detect_ctx_profile(provider, model)
            if provider == "llama.cpp"
            else None
        )
        ctx_mode = ctx_profile.get("key") if isinstance(ctx_profile, dict) else None
        ctx_profile_preset = (
            ctx_profile.get("preset") if isinstance(ctx_profile, dict) else None
        )
        max_n_ctx = (
            self._positive_int(ctx_profile.get("max_n_ctx"))
            if isinstance(ctx_profile, dict)
            else None
        )
        saved_params = self.parameters.value(parameter_key)
        if saved_params == {}:
            saved_params = None
        if saved_params is not None and ctx_mode is not None:
            saved_n_ctx = ModelProviderService._display_n_ctx(saved_params, ctx_mode)
            profiles = saved_params.get("n_ctx_profiles") if isinstance(saved_params, dict) else None
            profile = profiles.get(ctx_mode) if isinstance(profiles, dict) else None
            profile_caps = profile.get("capabilities") if isinstance(profile, dict) else None
            cap_source = profile_caps if isinstance(profile_caps, dict) else (
                {} if provider == "llama.cpp" else (saved_params if isinstance(saved_params, dict) else {})
            )
            caps = ModelProviderService._display_field(cap_source, "chat_template_caps")
            needs_languages = (
                ModelProviderService._translation_caps_match(caps)
                and not ModelProviderService._display_languages(cap_source)
            )
            if (
                saved_n_ctx is not None
                and not needs_languages
                and self._has_saved_params(saved_params)
                and (provider != "llama.cpp" or isinstance(profile_caps, dict))
            ):
                saved_profile_preset = ctx_profile_preset or ModelProviderService._display_ctx_profile(saved_params, ctx_mode)
                saved_max_n_ctx = max_n_ctx or self._positive_int(saved_params.get("max_n_ctx") if isinstance(saved_params, dict) else None)
                needs_save = False
                merged = dict(saved_params) if isinstance(saved_params, dict) else {}
                if ctx_mode and ctx_profile_preset and not ModelProviderService._display_ctx_profile(saved_params, ctx_mode):
                    profiles = merged.get("n_ctx_profiles")
                    profiles = dict(profiles) if isinstance(profiles, dict) else {}
                    existing_profile = profiles.get(ctx_mode) if isinstance(profiles.get(ctx_mode), dict) else {}
                    existing_caps = existing_profile.get("capabilities") if isinstance(existing_profile.get("capabilities"), dict) else {}
                    profiles[ctx_mode] = {
                        "preset": ctx_profile_preset,
                        "capabilities": existing_caps,
                    }
                    merged["n_ctx_profiles"] = profiles
                    saved_profile_preset = ctx_profile_preset
                    needs_save = True
                if saved_max_n_ctx is not None and self._positive_int(merged.get("max_n_ctx")) != saved_max_n_ctx:
                    merged["max_n_ctx"] = saved_max_n_ctx
                    needs_save = True
                if provider == "llama.cpp" and isinstance(saved_params, dict):
                    stale_caps = {"modalities", "chat_template_caps", "languages", "moe", "mtp", "speculative_type"}
                    if stale_caps.intersection(merged.keys()):
                        for stale_key in stale_caps:
                            merged.pop(stale_key, None)
                        needs_save = True
                if needs_save:
                    self.parameters.value(parameter_key, merged)
                    saved_params = merged
                    profiles = saved_params.get("n_ctx_profiles") if isinstance(saved_params, dict) else None
                    profile = profiles.get(ctx_mode) if isinstance(profiles, dict) else None
                    profile_caps = profile.get("capabilities") if isinstance(profile, dict) else None
                    cap_source = profile_caps if isinstance(profile_caps, dict) else (
                        {} if provider == "llama.cpp" else (saved_params if isinstance(saved_params, dict) else {})
                    )
                return {
                    "params": ModelProviderService._display_params(saved_params),
                    "modalities": ModelProviderService._display_field(cap_source, "modalities"),
                    "chat_template_caps": ModelProviderService._display_field(cap_source, "chat_template_caps"),
                    "languages": ModelProviderService._display_languages(cap_source),
                    "moe": ModelProviderService._display_moe(cap_source),
                    "mtp": ModelProviderService._display_mtp(cap_source),
                    "speculative_type": ModelProviderService._display_speculative_type(cap_source),
                    "n_ctx": saved_n_ctx,
                    "ctx_mode": ctx_mode,
                    "ctx_profile_preset": saved_profile_preset,
                    "max_n_ctx": saved_max_n_ctx,
                    "source": "database",
                }
        if (
            saved_params is not None
            and ctx_mode is None
            and provider != "llama.cpp"
            and self._has_saved_params(saved_params)
        ):
            return {
                "params": ModelProviderService._display_params(saved_params),
                "modalities": ModelProviderService._display_field(
                    saved_params, "modalities"
                ),
                "chat_template_caps": ModelProviderService._display_field(
                    saved_params, "chat_template_caps"
                ),
                "languages": ModelProviderService._display_languages(saved_params),
                "moe": ModelProviderService._display_moe(saved_params),
                "mtp": ModelProviderService._display_mtp(saved_params),
                "speculative_type": ModelProviderService._display_speculative_type(saved_params),
                "n_ctx": ModelProviderService._display_n_ctx(saved_params),
                "ctx_mode": None,
                "max_n_ctx": self._positive_int(saved_params.get("max_n_ctx")),
                "source": "database",
            }

        configuration = self.models.provider(provider)
        if not configuration:
            raise ProviderValidationError("Provider is not configured")
        ip = (configuration.get("ip") or "").rstrip("/")
        port = configuration.get("port")
        if not ip or not port:
            raise ProviderValidationError("Provider connection is incomplete")
        url = (
            f"{ip}:{port}/props?model="
            f"{urllib.parse.quote(str(model), safe='')}"
        )
        load_error = None
        try:
            with urllib.request.urlopen(url) as response:
                payload = json.loads(response.read().decode("utf-8"))
        except Exception as error:
            load_error = error
            error_message = str(error)
            if isinstance(error, urllib.error.HTTPError):
                try:
                    body = error.read().decode("utf-8", errors="replace")
                    parsed = json.loads(body)
                    if isinstance(parsed, dict):
                        err_obj = parsed.get("error")
                        if isinstance(err_obj, dict):
                            error_message = str(err_obj.get("message") or error_message)
                        elif isinstance(err_obj, str):
                            error_message = err_obj
                except Exception:
                    pass
            if provider == "llama.cpp" and ctx_mode:
                merged = dict(saved_params) if isinstance(saved_params, dict) else {}
                invalid_profiles = merged.get("invalid_ctx_profiles")
                invalid_profiles = dict(invalid_profiles) if isinstance(invalid_profiles, dict) else {}
                invalid_profiles[ctx_mode] = {
                    "message": error_message[:500],
                    "preset": ctx_profile_preset or "",
                }
                merged["invalid_ctx_profiles"] = invalid_profiles
                if max_n_ctx is not None:
                    merged["max_n_ctx"] = max_n_ctx
                self.parameters.value(parameter_key, merged)
                raise ProviderCatalogError(
                    f"Model could not be loaded by llama.cpp for the current startup preset: {error_message}"
                ) from error
            if saved_params is not None:
                return {
                    "params": ModelProviderService._display_params(saved_params),
                    "modalities": ModelProviderService._display_field(
                        saved_params, "modalities"
                    ),
                    "chat_template_caps": ModelProviderService._display_field(
                        saved_params, "chat_template_caps"
                    ),
                    "languages": ModelProviderService._display_languages(saved_params),
                    "moe": ModelProviderService._display_moe(saved_params),
                    "mtp": ModelProviderService._display_mtp(saved_params),
                    "speculative_type": ModelProviderService._display_speculative_type(saved_params),
                    "n_ctx": ModelProviderService._display_n_ctx(
                        saved_params, ctx_mode
                    ),
                    "ctx_mode": ctx_mode,
                    "ctx_profile_preset": ctx_profile_preset or ModelProviderService._display_ctx_profile(saved_params, ctx_mode),
                    "max_n_ctx": max_n_ctx or self._positive_int(saved_params.get("max_n_ctx")),
                    "source": "database",
                }
            raise ProviderCatalogError(
                "Could not read model parameters"
            ) from error


        settings = payload.get("default_generation_settings") or {}
        params = settings.get("params") if isinstance(settings, dict) else None
        if isinstance(params, dict):
            params = {
                key: ModelProviderService._round_model_param_value(value)
                for key, value in params.items()
            }


        modalities = payload.get("modalities") if isinstance(payload, dict) else None
        chat_template_caps = payload.get("chat_template_caps") if isinstance(payload, dict) else None
        chat_template = payload.get("chat_template") if isinstance(payload, dict) else None
        languages = ModelProviderService._extract_languages(
            chat_template,
            chat_template_caps,
        )
        n_ctx = None
        if isinstance(settings, dict):
            n_ctx = settings.get("n_ctx")
        if n_ctx is None and isinstance(payload, dict):
            n_ctx = payload.get("n_ctx")

        model_path = payload.get("model_path") if isinstance(payload, dict) else None



        updating_mode_only = (
            saved_params is not None
            and ctx_mode is not None
            and ModelProviderService._display_n_ctx(saved_params, ctx_mode) is None
            and self._has_saved_params(saved_params)
        )
        if updating_mode_only:
            merged = dict(saved_params) if isinstance(saved_params, dict) else {}
            modes = merged.get("n_ctx_modes")
            if not isinstance(modes, dict):
                modes = {}
            modes = dict(modes)
            if n_ctx is not None:
                modes[ctx_mode] = n_ctx
                merged["n_ctx_modes"] = modes
            profiles = merged.get("n_ctx_profiles")
            if not isinstance(profiles, dict):
                profiles = {}
            profiles = dict(profiles)
            existing_profile = profiles.get(ctx_mode) if isinstance(profiles.get(ctx_mode), dict) else {}
            existing_caps = existing_profile.get("capabilities") if isinstance(existing_profile.get("capabilities"), dict) else {}
            merged_caps = {
                "modalities": modalities if isinstance(modalities, dict) else (existing_caps.get("modalities") if isinstance(existing_caps.get("modalities"), dict) else {}),
                "chat_template_caps": chat_template_caps if isinstance(chat_template_caps, dict) else (existing_caps.get("chat_template_caps") if isinstance(existing_caps.get("chat_template_caps"), dict) else {}),
                "languages": languages or (existing_caps.get("languages") if isinstance(existing_caps.get("languages"), dict) else {}),
                "moe": self._display_moe(merged) or self._display_moe(existing_caps),
                "mtp": self._display_mtp(merged) or self._display_mtp(existing_caps),
                "speculative_type": self._display_speculative_type(merged) or self._display_speculative_type(existing_caps),
            }
            if ctx_mode and ctx_profile_preset:
                profiles[ctx_mode] = {
                    "preset": ctx_profile_preset,
                    "capabilities": merged_caps,
                }
                merged["n_ctx_profiles"] = profiles
            elif ctx_mode:
                profiles[ctx_mode] = {
                    "preset": existing_profile.get("preset") or "",
                    "capabilities": merged_caps,
                }
                merged["n_ctx_profiles"] = profiles
            invalid_profiles = merged.get("invalid_ctx_profiles")
            if isinstance(invalid_profiles, dict) and ctx_mode in invalid_profiles:
                invalid_profiles = dict(invalid_profiles)
                invalid_profiles.pop(ctx_mode, None)
                if invalid_profiles:
                    merged["invalid_ctx_profiles"] = invalid_profiles
                else:
                    merged.pop("invalid_ctx_profiles", None)
            if max_n_ctx is not None:
                merged["max_n_ctx"] = max_n_ctx
            if model_path:
                merged["model_path"] = str(model_path)
            for stale_key in ("modalities", "chat_template_caps", "languages", "mtp", "speculative_type"):
                merged.pop(stale_key, None)
            # keep top-level moe only as legacy fallback; profile caps are source of truth
            self.parameters.value(parameter_key, merged)
            return {
                "params": ModelProviderService._display_params(merged),
                "modalities": merged_caps.get("modalities") or {},
                "chat_template_caps": merged_caps.get("chat_template_caps") or {},
                "languages": merged_caps.get("languages") or {},
                "moe": self._display_moe(merged_caps),
                "mtp": self._display_mtp(merged_caps),
                "speculative_type": self._display_speculative_type(merged_caps),
                "n_ctx": n_ctx,
                "ctx_mode": ctx_mode,
                "ctx_profile_preset": ctx_profile_preset or ModelProviderService._display_ctx_profile(merged, ctx_mode),
                "max_n_ctx": max_n_ctx or self._positive_int(merged.get("max_n_ctx")),
                "source": "provider",
            }


        full = {}
        if params is not None:
            full["params"] = params
        if provider != "llama.cpp":
            if modalities is not None:
                full["modalities"] = modalities
            if chat_template_caps is not None:
                full["chat_template_caps"] = chat_template_caps
            if languages:
                full["languages"] = languages
            elif isinstance(saved_params, dict) and isinstance(saved_params.get("languages"), dict):
                full["languages"] = dict(saved_params["languages"])
        if model_path:
            full["model_path"] = str(model_path)
        if isinstance(saved_params, dict) and "moe" in saved_params:
            full["moe"] = self._display_moe(saved_params)
        if isinstance(saved_params, dict) and "mtp" in saved_params:
            full["mtp"] = self._display_mtp(saved_params)
            full["speculative_type"] = self._display_speculative_type(saved_params)
        if ctx_mode is not None and n_ctx is not None:
            modes = {}
            if isinstance(saved_params, dict):
                existing = saved_params.get("n_ctx_modes")
                if isinstance(existing, dict):
                    modes = dict(existing)
            modes[ctx_mode] = n_ctx
            full["n_ctx_modes"] = modes
        elif isinstance(saved_params, dict):
            existing_modes = saved_params.get("n_ctx_modes")
            if isinstance(existing_modes, dict):
                full["n_ctx_modes"] = dict(existing_modes)

        if ctx_mode is not None and ctx_profile_preset:
            profiles = {}
            if isinstance(saved_params, dict):
                existing_profiles = saved_params.get("n_ctx_profiles")
                if isinstance(existing_profiles, dict):
                    profiles = dict(existing_profiles)
            profiles[ctx_mode] = {
                "preset": ctx_profile_preset,
                "capabilities": {
                    "modalities": modalities if isinstance(modalities, dict) else {},
                    "chat_template_caps": chat_template_caps if isinstance(chat_template_caps, dict) else {},
                    "languages": languages or (full.get("languages") if isinstance(full.get("languages"), dict) else {}),
                    "moe": self._display_moe(full),
                    "mtp": self._display_mtp(full),
                    "speculative_type": self._display_speculative_type(full),
                },
            }
            full["n_ctx_profiles"] = profiles
        elif isinstance(saved_params, dict):
            existing_profiles = saved_params.get("n_ctx_profiles")
            if isinstance(existing_profiles, dict):
                full["n_ctx_profiles"] = dict(existing_profiles)

        if max_n_ctx is not None:
            full["max_n_ctx"] = max_n_ctx
        elif isinstance(saved_params, dict) and self._positive_int(saved_params.get("max_n_ctx")) is not None:
            full["max_n_ctx"] = self._positive_int(saved_params.get("max_n_ctx"))

        if isinstance(saved_params, dict):
            invalid_profiles = saved_params.get("invalid_ctx_profiles")
            if isinstance(invalid_profiles, dict):
                invalid_profiles = dict(invalid_profiles)
                if ctx_mode:
                    invalid_profiles.pop(ctx_mode, None)
                if invalid_profiles:
                    full["invalid_ctx_profiles"] = invalid_profiles

        if not full:
            raise ProviderCatalogError("Unexpected parameter response")

        self.parameters.value(parameter_key, full)
        return {
            "params": params if isinstance(params, dict) else {},
            "modalities": modalities if isinstance(modalities, dict) else {},
            "chat_template_caps": (
                chat_template_caps if isinstance(chat_template_caps, dict) else {}
            ),
            "languages": ModelProviderService._display_languages(full),
            "moe": self._display_moe(full),
            "mtp": self._display_mtp(full),
            "speculative_type": self._display_speculative_type(full),
            "n_ctx": n_ctx,
            "ctx_mode": ctx_mode,
            "ctx_profile_preset": ctx_profile_preset or ModelProviderService._display_ctx_profile(full, ctx_mode),
            "max_n_ctx": max_n_ctx or self._positive_int(full.get("max_n_ctx")),
            "source": "provider",
        }

    @staticmethod
    def _runtime_argument(args, *names):
        """Return the value following the first matching runtime argument."""
        if not isinstance(args, list):
            return None
        for index, item in enumerate(args[:-1]):
            if str(item) in names:
                value = str(args[index + 1]).strip()
                return value or None
        return None

    def _detect_llama_speculative_type(self, model, timeout=10):
        """Return the verified llama.cpp speculative decoder type."""
        configuration = self.saved_connection("llama.cpp")
        if not configuration:
            return None
        models_url = self.catalog_client.models_url(
            configuration["ip"], configuration["port"]
        )
        parsed = urllib.parse.urlsplit(models_url)
        headers = {"Accept": "application/json"}
        api_key = configuration.get("api_key")
        if api_key:
            headers["Authorization"] = f"Bearer {api_key}"
        request = urllib.request.Request(models_url, headers=headers)
        try:
            with urllib.request.urlopen(request, timeout=timeout) as response:
                payload = json.load(response)
        except (OSError, TimeoutError, urllib.error.URLError, ValueError):
            return None

        entries = payload.get("data") if isinstance(payload, dict) else None
        if not isinstance(entries, list):
            entries = payload.get("models") if isinstance(payload, dict) else None
        if not isinstance(entries, list):
            return ""
        entry = next(
            (
                item
                for item in entries
                if isinstance(item, dict)
                and str(
                    item.get("id")
                    or item.get("model")
                    or item.get("name")
                    or ""
                ) == str(model)
            ),
            None,
        )
        status = entry.get("status") if isinstance(entry, dict) else None
        args = status.get("args") if isinstance(status, dict) else None
        draft_path = self._runtime_argument(args, "--model-draft", "-md")
        model_path = self._runtime_argument(args, "--model", "-m")
        spec_types = []
        if isinstance(args, list):
            spec_types = [
                str(args[index + 1]).casefold().strip()
                for index, item in enumerate(args[:-1])
                if str(item) == "--spec-type"
            ]
        supported_types = self.SPECULATIVE_RUNTIME_TYPES
        detected_type = ""
        for value in spec_types:
            for item in (part.strip() for part in value.split(",")):
                if item in supported_types:
                    detected_type = supported_types[item]
                    break
            if detected_type:
                break
        if spec_types and not detected_type:
            return ""
        if not detected_type:
            entry_name = (
                entry.get("id")
                or entry.get("model")
                or entry.get("name")
                or ""
            )
            candidate_names = (draft_path, model_path, entry_name)
            for candidate in candidate_names:
                if not candidate:
                    continue
                filename = Path(
                    str(candidate).replace("\\", "/")
                ).name.casefold()
                if "lilicorr" in filename:
                    detected_type = "lilicorr"
                elif "dspark" in filename:
                    detected_type = "dspark"
                elif "eagle3" in filename or "eagle-3" in filename:
                    detected_type = "eagle3"
                elif "dflash2" in filename:
                    detected_type = "dflash2"
                elif "dflash" in filename:
                    detected_type = "dflash"
                elif "mtp" in filename:
                    detected_type = "mtp"
                if detected_type:
                    break
            if not detected_type:
                return ""

        worker_port = self._runtime_argument(args, "--port")
        try:
            worker_port_number = int(worker_port) if worker_port else None
        except (TypeError, ValueError):
            worker_port_number = None
        if worker_port_number and not 1 <= worker_port_number <= 65535:
            worker_port_number = None
        if worker_port_number and parsed.hostname:
            hostname = parsed.hostname
            if ":" in hostname:
                hostname = f"[{hostname}]"
            slots_url = urllib.parse.urlunsplit(
                (
                    parsed.scheme,
                    f"{hostname}:{worker_port_number}",
                    "/slots",
                    "",
                    "",
                )
            )
            try:
                slots_request = urllib.request.Request(slots_url, headers=headers)
                with urllib.request.urlopen(
                    slots_request, timeout=timeout
                ) as response:
                    slots = json.load(response)
                if isinstance(slots, list):
                    for slot in slots:
                        if (
                            not isinstance(slot, dict)
                            or slot.get("speculative") is not True
                        ):
                            continue
                        params = slot.get("params")
                        types = (
                            params.get("speculative.types")
                            if isinstance(params, dict)
                            else ""
                        )
                        active_types = [
                            value.strip()
                            for value in str(types).casefold().split(",")
                        ]
                        active_decoder = next(
                            (
                                supported_types[value]
                                for value in active_types
                                if value in supported_types
                            ),
                            "",
                        )
                        if active_decoder:
                            return active_decoder
            except (OSError, TimeoutError, urllib.error.URLError, ValueError):
                pass

        # N-gram speculation does not require a draft model and may produce no
        # draft for a short probe whose token history has no reusable pattern.
        # An explicit active startup argument is therefore the reliable signal.
        if detected_type in self.NGRAM_SPECULATIVE_TYPES:
            return detected_type

        probe_path = parsed.path[: -len("/models")] + "/chat/completions"
        probe_url = urllib.parse.urlunsplit(
            (parsed.scheme, parsed.netloc, probe_path, "", "")
        )
        probe_body = json.dumps(
            {
                "model": str(model),
                "messages": [
                    {
                        "role": "user",
                        "content": "Continue briefly: 1, 2, 3, 4, 5,",
                    }
                ],
                "max_tokens": 32,
                "temperature": 0,
                "stream": False,
            }
        ).encode("utf-8")
        probe_headers = {**headers, "Content-Type": "application/json"}
        probe_request = urllib.request.Request(
            probe_url,
            data=probe_body,
            headers=probe_headers,
            method="POST",
        )
        try:
            with urllib.request.urlopen(
                probe_request, timeout=max(timeout, 30)
            ) as response:
                probe = json.load(response)
        except (OSError, TimeoutError, urllib.error.URLError, ValueError):
            return ""
        timings = probe.get("timings") if isinstance(probe, dict) else None
        drafted = timings.get("draft_n") if isinstance(timings, dict) else 0
        if (
            isinstance(drafted, (int, float))
            and not isinstance(drafted, bool)
            and drafted > 0
        ):
            return detected_type
        return ""

    def _detect_llama_mtp(self, model, timeout=10):
        """Return live native-MTP support for compatibility callers."""
        detected = self._detect_llama_speculative_type(model, timeout=timeout)
        if detected is None:
            return None
        return detected == "mtp"

    def fetch_model_metadata(self, provider, model):
        """Return local MoE and speculative-decoding metadata."""
        if provider not in ("llama.cpp", "vllm"):
            self.spec(provider)
            return {
                "moe": 0,
                "mtp": False,
                "speculative_type": "",
                "source": "database",
            }

        parameter_key = f"{provider}::{model}"
        saved_params = self.parameters.value(parameter_key)
        speculative_saved = isinstance(saved_params, dict) and (
            "mtp" in saved_params or "speculative_type" in saved_params
        )
        if speculative_saved:
            speculative_type = self._display_speculative_type(saved_params)
        else:
            speculative_type = (
                self._detect_llama_speculative_type(model)
                if provider == "llama.cpp"
                else ""
            )
            if speculative_type is None:
                speculative_type = self._display_speculative_type(saved_params)
        mtp = bool(speculative_type)
        if isinstance(saved_params, dict) and "moe" in saved_params:
            if speculative_saved:
                merged = dict(saved_params)
                if provider == "llama.cpp":
                    ctx_profile = self.detect_ctx_profile(provider, model)
                    ctx_mode = ctx_profile.get("key") if isinstance(ctx_profile, dict) else None
                    if ctx_mode:
                        profiles = merged.get("n_ctx_profiles")
                        profiles = dict(profiles) if isinstance(profiles, dict) else {}
                        profile = profiles.get(ctx_mode) if isinstance(profiles.get(ctx_mode), dict) else {}
                        caps = profile.get("capabilities") if isinstance(profile.get("capabilities"), dict) else {}
                        caps = dict(caps)
                        changed = False
                        if "moe" not in caps:
                            caps["moe"] = self._display_moe(saved_params)
                            changed = True
                        if "mtp" not in caps:
                            caps["mtp"] = self._display_mtp(saved_params)
                            changed = True
                        if speculative_type and not caps.get("speculative_type"):
                            caps["speculative_type"] = speculative_type
                            changed = True
                        if changed:
                            profile = dict(profile)
                            profile["capabilities"] = caps
                            if ctx_profile.get("preset") and not profile.get("preset"):
                                profile["preset"] = ctx_profile.get("preset")
                            profiles[ctx_mode] = profile
                            merged["n_ctx_profiles"] = profiles
                            self.parameters.value(parameter_key, merged)
                return {
                    "moe": self._display_moe(saved_params),
                    "mtp": self._display_mtp(saved_params),
                    "speculative_type": speculative_type,
                    "source": "database",
                }
            merged = dict(saved_params)
            merged["mtp"] = bool(mtp)
            merged["speculative_type"] = speculative_type
            if provider == "llama.cpp":
                ctx_profile = self.detect_ctx_profile(provider, model)
                ctx_mode = ctx_profile.get("key") if isinstance(ctx_profile, dict) else None
                if ctx_mode:
                    profiles = merged.get("n_ctx_profiles")
                    profiles = dict(profiles) if isinstance(profiles, dict) else {}
                    profile = profiles.get(ctx_mode) if isinstance(profiles.get(ctx_mode), dict) else {}
                    caps = profile.get("capabilities") if isinstance(profile.get("capabilities"), dict) else {}
                    caps = dict(caps)
                    caps["moe"] = self._display_moe(saved_params)
                    caps["mtp"] = bool(mtp)
                    caps["speculative_type"] = speculative_type
                    profile = dict(profile)
                    profile["capabilities"] = caps
                    if ctx_profile.get("preset") and not profile.get("preset"):
                        profile["preset"] = ctx_profile.get("preset")
                    profiles[ctx_mode] = profile
                    merged["n_ctx_profiles"] = profiles
            self.parameters.value(parameter_key, merged)
            return {
                "moe": self._display_moe(saved_params),
                "mtp": bool(mtp),
                "speculative_type": speculative_type,
                "source": "provider" if provider == "llama.cpp" else "database",
            }

        model_path = None
        if isinstance(saved_params, dict):
            raw_path = saved_params.get("model_path")
            if raw_path:
                model_path = str(raw_path)

        if not model_path:
            configuration = self.models.provider(provider)
            if not configuration:
                raise ProviderValidationError("Provider is not configured")
            ip = (configuration.get("ip") or "").rstrip("/")
            port = configuration.get("port")
            if not ip or not port:
                raise ProviderValidationError("Provider connection is incomplete")
            url = (
                f"{ip}:{port}/props?model="
                f"{urllib.parse.quote(str(model), safe='')}"
            )
            try:
                with urllib.request.urlopen(url) as response:
                    payload = json.loads(response.read().decode("utf-8"))
            except Exception as error:
                raise ProviderCatalogError(
                    "Could not read model metadata"
                ) from error
            model_path = payload.get("model_path") if isinstance(payload, dict) else None

        moe_expert_count = self._gguf_moe_expert_count(model_path)
        if moe_expert_count is None:
            moe_expert_count = 0

        merged = dict(saved_params) if isinstance(saved_params, dict) else {}
        if model_path:
            merged["model_path"] = str(model_path)
        merged["moe"] = int(moe_expert_count)
        merged["mtp"] = bool(mtp)
        merged["speculative_type"] = speculative_type
        if provider == "llama.cpp":
            ctx_profile = self.detect_ctx_profile(provider, model)
            ctx_mode = ctx_profile.get("key") if isinstance(ctx_profile, dict) else None
            if ctx_mode:
                profiles = merged.get("n_ctx_profiles")
                profiles = dict(profiles) if isinstance(profiles, dict) else {}
                profile = profiles.get(ctx_mode) if isinstance(profiles.get(ctx_mode), dict) else {}
                caps = profile.get("capabilities") if isinstance(profile.get("capabilities"), dict) else {}
                caps = dict(caps)
                caps["moe"] = int(moe_expert_count)
                caps["mtp"] = bool(mtp)
                caps["speculative_type"] = speculative_type
                profile = dict(profile)
                profile["capabilities"] = caps
                if ctx_profile.get("preset") and not profile.get("preset"):
                    profile["preset"] = ctx_profile.get("preset")
                profiles[ctx_mode] = profile
                merged["n_ctx_profiles"] = profiles
        self.parameters.value(parameter_key, merged)
        return {
            "moe": int(moe_expert_count),
            "mtp": bool(mtp),
            "speculative_type": speculative_type,
            "source": "provider",
        }

    def model_params_status(self, provider, model):
        """Return saved parameter/context state without reading ``/props``."""
        self.spec(provider)
        saved = self.parameters.value(f"{provider}::{model}")
        ctx_profile_preset = None
        max_n_ctx = None
        if provider == "llama.cpp":
            ctx_profile = self.detect_ctx_profile(provider, model)
            ctx_mode = ctx_profile.get("key") if isinstance(ctx_profile, dict) else None
            ctx_profile_preset = ctx_profile.get("preset") if isinstance(ctx_profile, dict) else None
            max_n_ctx = self._positive_int(ctx_profile.get("max_n_ctx")) if isinstance(ctx_profile, dict) else None
            tier = None
        elif provider == "vllm":
            ctx_mode = None
            tier = None
        else:
            tier = "Free"
            if isinstance(saved, dict) and saved.get("tier"):
                tier = str(saved.get("tier"))
            ctx_mode = f"API::{tier}"
        params_saved = self._has_saved_params(saved)
        n_ctx = self._display_n_ctx(saved, ctx_mode)
        if provider == "llama.cpp":
            params_saved = self._has_saved_params(saved) and n_ctx is not None
        if not ctx_profile_preset:
            ctx_profile_preset = self._display_ctx_profile(saved, ctx_mode)
        if max_n_ctx is None:
            max_n_ctx = self._positive_int(saved.get("max_n_ctx")) if isinstance(saved, dict) else None
        if provider == "llama.cpp" and max_n_ctx is not None and isinstance(saved, dict) and self._positive_int(saved.get("max_n_ctx")) != max_n_ctx:
            merged = dict(saved)
            merged["max_n_ctx"] = max_n_ctx
            self.parameters.value(f"{provider}::{model}", merged)
        elif provider == "llama.cpp" and max_n_ctx is not None and saved is None:
            # store max ctx even before params are read
            self.parameters.value(f"{provider}::{model}", {"max_n_ctx": max_n_ctx})
        cap_source = saved if isinstance(saved, dict) else {}
        if provider == "llama.cpp":
            if ctx_mode and isinstance(saved, dict):
                profiles = saved.get("n_ctx_profiles")
                profile = profiles.get(ctx_mode) if isinstance(profiles, dict) else None
                caps = profile.get("capabilities") if isinstance(profile, dict) else None
                cap_source = caps if isinstance(caps, dict) else {}
            else:
                cap_source = {}
        has_capabilities = isinstance(cap_source, dict) and (
            bool(cap_source.get("modalities"))
            or bool(cap_source.get("chat_template_caps"))
            or bool(self._display_languages(cap_source))
            or self._display_moe(cap_source) > 0
            or self._display_mtp(cap_source)
        )
        has_any_saved = isinstance(saved, dict) and (
            saved.get("n_ctx") is not None or bool(saved.get("n_ctx_modes")) or bool(saved.get("n_ctx_profiles"))
        )
        if not params_saved and not has_capabilities and not has_any_saved:
            state = "missing_params"
        elif provider == "llama.cpp" and n_ctx is None:
            # Missing ctx for the active preset/profile (including stale legacy cache).
            state = "missing_ctx"
        else:
            state = "complete"
        display_params = self._display_params(saved) if (params_saved or provider != "llama.cpp") else {}
        return {
            "state": state,
            "params_saved": params_saved,
            "params": display_params,
            "threat_detection": self.model_threat_detection(provider, model),
            "modalities": self._display_field(cap_source, "modalities"),
            "chat_template_caps": self._display_field(cap_source, "chat_template_caps"),
            "languages": self._display_languages(cap_source),
            "moe": self._display_moe(cap_source),
            "mtp": self._display_mtp(cap_source),
            "speculative_type": self._display_speculative_type(cap_source),
            "ctx_mode": ctx_mode,
            "ctx_profile_preset": ctx_profile_preset,
            "n_ctx": n_ctx,
            "max_n_ctx": max_n_ctx,
            "tier": tier,
        }

    def model_threat_detection(self, provider, model, enabled=None):
        """Read or save per-model response threat detection."""
        self.spec(provider)
        key = f"{provider}::{model}"
        operation = getattr(self.parameters, "threat_detection", None)
        if not callable(operation):
            return True if enabled is None else enabled
        if enabled is None:
            return operation(key)
        if not isinstance(enabled, bool):
            raise ProviderValidationError(
                "Threat detection state must be a boolean"
            )
        return operation(key, enabled)

    @staticmethod
    def _round_model_param_value(value):
        """Round a model parameter to the nearest 0.005 (3 decimals)."""
        if isinstance(value, bool):
            return value
        if isinstance(value, (int, float)):
            rounded = round(value / 0.005) * 0.005
            rounded = round(rounded, 3)
            if isinstance(value, int) and float(rounded).is_integer():
                return int(rounded)
            return rounded
        if isinstance(value, dict):
            return {
                key: ModelProviderService._round_model_param_value(item)
                for key, item in value.items()
            }
        if isinstance(value, list):
            return [
                ModelProviderService._round_model_param_value(item)
                for item in value
            ]
        return value


    _round_param_value = _round_model_param_value
    _round_params = _round_model_param_value
    _round_to_accuracy = _round_model_param_value
    round_model_param = _round_model_param_value

    @staticmethod
    def _gguf_moe_expert_count(model_path):
        """Return the MoE expert count from GGUF metadata, or None when unknown."""
        if not model_path:
            return None
        path = Path(str(model_path))
        if not path.exists():
            return None
        try:
            from gguf import GGUFReader
        except Exception:
            logger.warning("gguf package is unavailable; cannot read MoE metadata")
            return None
        try:
            reader = GGUFReader(str(path))
        except Exception:
            logger.exception("Could not read GGUF metadata from %s", path)
            return None

        count = 0
        for key, field in reader.fields.items():
            lower = str(key).lower()
            if "expert_count" not in lower:
                continue
            try:
                raw = field.parts[-1]
                if hasattr(raw, "tolist"):
                    raw = raw.tolist()
                if isinstance(raw, (list, tuple)):
                    raw = raw[0] if raw else 0
                count = max(count, int(raw))
            except Exception:
                count = max(count, 1)

        if count > 0:
            return count

        for key in reader.fields:
            lower = str(key).lower()
            if "expert" in lower or "moe" in lower:
                return 1
        return 0

    _PARAM_METADATA_KEYS = {
        "modalities",
        "chat_template_caps",
        "n_ctx_modes",
        "n_ctx_profiles",
        "n_ctx",
        "max_n_ctx",
        "moe",
        "mtp",
        "speculative_type",
        "model_path",
        "languages",
        "invalid_ctx_profiles",
        "threat_detection",
        "tier",
    }

    @staticmethod
    def _display_params(saved_params):
        """Return only the generation parameters for the modal.

        The stored payload may wrap generation params under ``params``
        together with metadata, or it may be an older flat parameters object.
        Only generation params are shown in the modal.
        """
        if not isinstance(saved_params, dict):
            return {}
        params = saved_params.get("params")
        if isinstance(params, dict):
            return params
        # Legacy flat format: strip known metadata keys.
        return {
            key: value
            for key, value in saved_params.items()
            if key not in ModelProviderService._PARAM_METADATA_KEYS
        }

    @staticmethod
    def _has_saved_params(saved_params):
        """Return whether a cache row contains generation parameters."""
        if not isinstance(saved_params, dict):
            return False
        if "params" in saved_params:
            params = saved_params.get("params")
            return isinstance(params, dict) and bool(params)
        return any(
            key not in ModelProviderService._PARAM_METADATA_KEYS
            for key in saved_params
        )

    @staticmethod
    def _translation_caps_match(chat_template_caps):
        """Return True for templates that declare the TranslateGemma-style schema."""
        if not isinstance(chat_template_caps, dict):
            return False
        return (
            chat_template_caps.get("supports_string_content") is False
            and chat_template_caps.get("supports_system_role") is False
        )

    @staticmethod
    def _extract_languages(chat_template, chat_template_caps):
        """Extract language map from a TranslateGemma-style chat template."""
        if not ModelProviderService._translation_caps_match(chat_template_caps):
            return {}
        if not isinstance(chat_template, str) or "source_lang_code" not in chat_template:
            return {}
        match = TRANSLATION_LANGUAGES_PATTERN.search(chat_template)
        if not match:
            return {}
        raw = match.group(1)
        try:
            import ast

            parsed = ast.literal_eval(raw)
        except Exception:
            return {}
        if not isinstance(parsed, dict):
            return {}
        languages = {}
        for code, name in parsed.items():
            code_text = str(code or "").strip()
            name_text = str(name or "").strip()
            if not code_text or not name_text:
                continue
            languages[code_text] = name_text
        return languages

    @staticmethod
    def _display_languages(saved_params):
        """Return saved translation language map when present."""
        if isinstance(saved_params, dict) and isinstance(saved_params.get("languages"), dict):
            return dict(saved_params["languages"])
        return {}

    @staticmethod
    def _display_field(saved_params, field):
        """Return one nested capability field (modalities, chat_template_caps)."""
        if isinstance(saved_params, dict) and isinstance(saved_params.get(field), dict):
            return saved_params[field]
        return {}

    @staticmethod
    def _display_moe(saved_params):
        """Return the saved MoE expert count (0 when unknown/not MoE)."""
        if not isinstance(saved_params, dict):
            return 0
        value = saved_params.get("moe")
        if isinstance(value, bool):
            return int(value)
        if isinstance(value, (int, float)):
            return max(0, int(value))
        return 0

    @staticmethod
    def _display_mtp(saved_params):
        """Return whether speculative drafting was verified for the model."""
        return bool(ModelProviderService._display_speculative_type(saved_params))

    @staticmethod
    def _display_speculative_type(saved_params):
        """Return the normalized saved speculative decoder type."""
        if not isinstance(saved_params, dict):
            return ""
        value = str(saved_params.get("speculative_type") or "").casefold().strip()
        if value in ModelProviderService.SPECULATIVE_TYPES:
            return value
        return "mtp" if saved_params.get("mtp") is True else ""

    @staticmethod
    def _display_ctx_profile(saved_params, mode=None):
        """Return saved preset/profile text for a llama.cpp context profile key."""
        if not isinstance(saved_params, dict) or not mode:
            return None
        profiles = saved_params.get("n_ctx_profiles")
        if not isinstance(profiles, dict):
            return None
        value = profiles.get(mode)
        if isinstance(value, dict):
            preset = value.get("preset")
            if isinstance(preset, str) and preset.strip():
                return preset
        elif isinstance(value, str) and value.strip():
            return value
        return None

    @staticmethod
    def _display_n_ctx(saved_params, mode=None):
        """Return the saved context size for *mode*, if present.

        Remote API providers keep a top-level fallback. llama.cpp profile
        modes require an exact profile-key match (no legacy fallback).
        """
        if not isinstance(saved_params, dict):
            return None
        modes = saved_params.get("n_ctx_modes")
        if isinstance(modes, dict) and mode:
            value = modes.get(mode)
            if isinstance(value, bool):
                pass
            elif isinstance(value, (int, float)):
                return int(value)
            elif isinstance(value, str) and value.strip():
                try:
                    return int(float(value.strip()))
                except ValueError:
                    pass
        # No legacy/top-level fallback for llama.cpp profile keys.
        if isinstance(mode, str) and mode and not mode.startswith("API::"):
            return None
        value = saved_params.get("n_ctx")
        if isinstance(value, bool):
            return None
        if isinstance(value, (int, float)):
            return int(value)
        if isinstance(value, str) and value.strip():
            try:
                return int(float(value.strip()))
            except ValueError:
                return None
        return None

    def _attach_saved_modalities(self, models):
        """Attach locally saved modality flags to each model, if any."""
        return self._attach_saved_capabilities("llama.cpp", models)

    def _attach_saved_capabilities(self, provider, models):
        """Attach saved modality and tool-capability flags to each model."""
        updated = []
        llama_models_data = self._llama_models_data("llama.cpp") if provider == "llama.cpp" else None
        for model in models:
            entry = dict(model)
            model_name = entry.get("id") or entry.get("name")
            if model_name:
                saved = self.parameters.value(f"{provider}::{model_name}")
                cap_source = saved
                if provider == "llama.cpp":
                    profile = self._llama_profile_from_models_data(llama_models_data, model_name) if isinstance(llama_models_data, list) else None
                    ctx_mode = profile.get("key") if isinstance(profile, dict) else None
                    if ctx_mode and isinstance(saved, dict):
                        profiles = saved.get("n_ctx_profiles")
                        prof = profiles.get(ctx_mode) if isinstance(profiles, dict) else None
                        cap_source = prof.get("capabilities") if isinstance(prof, dict) and isinstance(prof.get("capabilities"), dict) else {}
                    else:
                        cap_source = {}
                modalities = (
                    ModelProviderService._display_field(cap_source, "modalities")
                    if cap_source else {}
                )
                if modalities:
                    entry["modalities"] = modalities
                caps = (
                    ModelProviderService._display_field(
                        cap_source, "chat_template_caps"
                    )
                    if cap_source else {}
                )
                if caps:
                    entry["chat_template_caps"] = caps
                languages = (
                    ModelProviderService._display_languages(cap_source)
                    if cap_source else []
                )
                if languages:
                    entry["languages"] = languages
                moe = self._display_moe(cap_source) if cap_source else 0
                if moe > 0:
                    entry["moe"] = moe
                if ModelProviderService._display_mtp(cap_source):
                    entry["mtp"] = True
                    entry["speculative_type"] = (
                        ModelProviderService._display_speculative_type(cap_source)
                    )
            updated.append(entry)
        return updated

    def delete_model_params(self, provider, model):
        """Remove cached defaults for one local provider model."""
        if provider not in ("llama.cpp", "vllm"):
            raise ProviderValidationError(
                "Additional parameters are only available for local providers"
            )
        return self.parameters.delete(f"{provider}::{model}")

    def clear_model_setup_invalid(self, provider, model):
        """Clear a stored setup-invalid marker for the current llama.cpp profile."""
        self.spec(provider)
        if provider != "llama.cpp":
            return {"cleared": False}
        ctx_profile = self.detect_ctx_profile(provider, model)
        ctx_mode = ctx_profile.get("key") if isinstance(ctx_profile, dict) else None
        saved = self.parameters.value(f"{provider}::{model}")
        if not isinstance(saved, dict):
            return {"cleared": False, "ctx_mode": ctx_mode}
        invalid_profiles = saved.get("invalid_ctx_profiles")
        if not isinstance(invalid_profiles, dict) or not invalid_profiles:
            return {"cleared": False, "ctx_mode": ctx_mode}
        merged = dict(saved)
        profiles = dict(invalid_profiles)
        changed = False
        if ctx_mode and ctx_mode in profiles:
            profiles.pop(ctx_mode, None)
            changed = True
        elif not ctx_mode:
            profiles = {}
            changed = True
        if not changed:
            return {"cleared": False, "ctx_mode": ctx_mode}
        if profiles:
            merged["invalid_ctx_profiles"] = profiles
        else:
            merged.pop("invalid_ctx_profiles", None)
        self.parameters.value(f"{provider}::{model}", merged)
        return {"cleared": True, "ctx_mode": ctx_mode}

    def save_model_params(self, provider, model, params):
        """Persist custom default parameters for one provider model."""
        self.spec(provider)
        if not isinstance(params, dict):
            raise ProviderValidationError("Parameters must be an object")
        parameter_key = f"{provider}::{model}"
        existing = self.parameters.value(parameter_key)
        full = existing if isinstance(existing, dict) else {}
        capability_keys = {
            "n_ctx",
            "modalities",
            "chat_template_caps",
            "tier",
            "mtp",
            "speculative_type",
            "languages",
            "moe",
        }
        capability_data = {
            key: params[key] for key in capability_keys if key in params
        }
        other = {
            key: value for key, value in params.items()
            if key not in capability_keys
        }
        if capability_data:
            if other:
                full["params"] = other
        else:
            full["params"] = params
        if "n_ctx" in capability_data:
            value = capability_data["n_ctx"]
            if value is None:
                full.pop("n_ctx", None)
            else:
                try:
                    value = int(value)
                except (TypeError, ValueError):
                    value = None
                if value is not None and provider not in ("llama.cpp", "vllm") and value < 1024:
                    value = 1024
                if value is None:
                    full.pop("n_ctx", None)
                else:
                    full["n_ctx"] = value
                    modes = full.get("n_ctx_modes")
                    modes = dict(modes) if isinstance(modes, dict) else {}
                    if provider == "llama.cpp":
                        mode = self.detect_ctx_mode(provider)
                        if mode:
                            modes[mode] = value
                    elif provider != "vllm":
                        tier = full.get("tier")
                        if not tier and "tier" in capability_data:
                            tier = capability_data.get("tier")
                        tier = str(tier or "Free")
                        full["tier"] = tier
                        modes[f"API::{tier}"] = value
                    if modes:
                        full["n_ctx_modes"] = modes
        if "modalities" in capability_data:
            full["modalities"] = capability_data["modalities"] or {}
        if "chat_template_caps" in capability_data:
            saved_caps = full.get("chat_template_caps")
            saved_caps = dict(saved_caps) if isinstance(saved_caps, dict) else {}
            incoming_caps = capability_data["chat_template_caps"]
            if isinstance(incoming_caps, dict):
                saved_caps.update(incoming_caps)
            full["chat_template_caps"] = saved_caps
        if "tier" in capability_data:
            full["tier"] = capability_data["tier"] or "Free"
        if "mtp" in capability_data:
            full["mtp"] = capability_data["mtp"] is True
        if "speculative_type" in capability_data:
            full["speculative_type"] = str(
                capability_data["speculative_type"] or ""
            ).casefold().strip()
        if "languages" in capability_data:
            value = capability_data["languages"]
            if isinstance(value, dict):
                full["languages"] = value
            elif isinstance(value, list):
                full["languages"] = {str(item): str(item) for item in value if str(item).strip()}
            elif value is True:
                existing_languages = full.get("languages")
                if not isinstance(existing_languages, dict) or not existing_languages:
                    full["languages"] = {"manual": True}
            elif not value:
                full["languages"] = {}
        if "moe" in capability_data:
            value = capability_data["moe"]
            if isinstance(value, bool):
                full["moe"] = 1 if value else 0
            else:
                try:
                    value = int(value)
                except (TypeError, ValueError):
                    value = 0
                full["moe"] = max(0, value)
        self.parameters.value(parameter_key, full)
        return full

    def status(self, provider):
        """Return live reachability and persisted state for one provider."""
        spec = self.spec(provider)
        configuration = self.models.provider(provider)
        summary = self.models.summary(provider)
        if not configuration:
            return {
                "provider": provider,
                "configured": False,
                "online": False,
                "enabled": False,
                "can_enable": False,
                "models_count": summary["total"],
                "enabled_count": summary["enabled"],
                "model_name": None,
                "size_gb": None,
                "via_cli": False,
                "cli_available": bool(
                    self.cli_runtime.supports(provider)
                    and self.cli_runtime.is_available(provider)
                ),
            }

        cli_available = bool(
            self.cli_runtime.supports(provider)
            and self.cli_runtime.is_available(provider)
        )
        model_name = None
        size_gb = None
        cli_mode = self._uses_cli_runtime(provider, configuration)
        if cli_mode:
            online = cli_available
            can_enable = online and summary["total"] > 0
            models_count = summary["total"]
            enabled_count = summary["enabled"]
        else:
            try:
                live_models = self._fetch_catalog(
                    provider,
                    configuration,
                    timeout=8 if spec.local else 2,
                )
                online = True
            except CATALOG_ERRORS:
                live_models = []
                online = False

        if not cli_mode and spec.single_live_model:
            can_enable = online and len(live_models) == 1
            if can_enable:
                entry = live_models[0]
                model_name = self.model_name(entry)
                size_gb = (
                    entry.get("size_gb") if isinstance(entry, dict) else None
                )
            models_count = 1 if can_enable else 0
            enabled_count = 1 if can_enable else 0
        elif not cli_mode:
            if online and spec.local:
                self._backfill_sizes(provider, live_models)
            can_enable = online and summary["total"] > 0
            models_count = summary["total"]
            enabled_count = summary["enabled"]

        enabled = configuration["enabled"] and can_enable
        if configuration["enabled"] and not can_enable:
            self.models.set_enabled(provider, False)

        return {
            "provider": provider,
            "configured": True,
            "online": online,
            "enabled": enabled,
            "can_enable": can_enable,
            "models_count": models_count,
            "enabled_count": enabled_count,
            "model_name": model_name,
            "size_gb": size_gb,
            "via_cli": bool(configuration.get("via_cli")),
            "cli_available": cli_available,
        }

    def is_online(self, provider):
        """Return whether a configured provider endpoint is reachable."""
        configuration = self.saved_connection(provider)
        if not configuration:
            return False
        if self._uses_cli_runtime(provider, configuration):
            return self.cli_runtime.is_available(provider)
        try:
            self._fetch_catalog(provider, configuration, timeout=2)
            return True
        except CATALOG_ERRORS:
            return False

    def llama_managed_tools(self, timeout=3):
        """Read live MCP tools from the configured llama.cpp server."""
        configuration = self.saved_connection("llama.cpp")
        if not configuration:
            return {
                "configured": False,
                "online": False,
                "tools_available": False,
                "status_code": None,
                "tools": [],
            }

        models_url = self.catalog_client.models_url(
            configuration["ip"],
            configuration["port"],
        )
        parsed = urllib.parse.urlsplit(models_url)
        tools_url = urllib.parse.urlunsplit(
            (parsed.scheme, parsed.netloc, "/tools", "", "")
        )
        tools_request = urllib.request.Request(
            tools_url,
            headers={"Accept": "application/json"},
        )
        try:
            with urllib.request.urlopen(tools_request, timeout=timeout) as response:
                status_code = int(getattr(response, "status", 0) or 0)
                payload = json.load(response)
        except urllib.error.HTTPError as error:
            return {
                "configured": True,
                "online": True,
                "tools_available": False,
                "status_code": error.code,
                "tools": [],
            }
        except (OSError, TimeoutError, json.JSONDecodeError, ValueError):
            return {
                "configured": True,
                "online": False,
                "tools_available": False,
                "status_code": None,
                "tools": [],
            }

        tools = payload if isinstance(payload, list) else []
        return {
            "configured": True,
            "online": status_code == 200,
            "tools_available": status_code == 200 and bool(tools),
            "status_code": status_code,
            "tools": tools,
        }

    def call_llama_managed_tool(self, tool_name, arguments, timeout=30):
        """Invoke one llama.cpp-managed tool through its server endpoint."""
        configuration = self.saved_connection("llama.cpp")
        if not configuration:
            raise ProviderValidationError("llama.cpp is not configured")
        if not isinstance(arguments, dict):
            raise ProviderValidationError("Tool arguments must be an object")
        models_url = self.catalog_client.models_url(
            configuration["ip"],
            configuration["port"],
        )
        parsed = urllib.parse.urlsplit(models_url)
        tools_url = urllib.parse.urlunsplit(
            (parsed.scheme, parsed.netloc, "/tools", "", "")
        )
        headers = {
            "Accept": "application/json",
            "Content-Type": "application/json",
        }
        api_key = configuration.get("api_key")
        if api_key:
            headers["Authorization"] = f"Bearer {api_key}"
        tool_request = urllib.request.Request(
            tools_url,
            data=json.dumps(
                {"tool": tool_name, "params": arguments}
            ).encode("utf-8"),
            headers=headers,
            method="POST",
        )
        try:
            with urllib.request.urlopen(tool_request, timeout=timeout) as response:
                payload = json.load(response)
        except (OSError, TimeoutError, urllib.error.URLError, ValueError) as error:
            raise ProviderValidationError(
                f"llama.cpp tool {tool_name} failed"
            ) from error
        if not isinstance(payload, dict):
            raise ProviderValidationError(
                f"llama.cpp tool {tool_name} returned an invalid result"
            )
        if payload.get("error"):
            raise ProviderValidationError(str(payload["error"]))
        return payload

    def detect_llama_loras(self, model_name, timeout=None, *, reload=False):
        """Detect LoRA adapters loaded for a configured llama.cpp model."""
        configuration = self.saved_connection("llama.cpp")
        if not configuration:
            return {
                "configured": False,
                "online": False,
                "detected": False,
                "model": model_name,
                "loras": [],
            }

        models_url = self.catalog_client.models_url(
            configuration["ip"],
            configuration["port"],
        )
        parsed = urllib.parse.urlsplit(models_url)
        base = (parsed.scheme, parsed.netloc)
        headers = {"Accept": "application/json"}
        api_key = configuration.get("api_key")
        if api_key:
            headers["Authorization"] = f"Bearer {api_key}"

        def _get_json(path, query=""):
            request = urllib.request.Request(
                urllib.parse.urlunsplit((base[0], base[1], path, query, "")),
                headers=headers,
            )
            kwargs = {"timeout": timeout} if timeout is not None else {}
            with urllib.request.urlopen(request, **kwargs) as response:
                return json.load(response)

        try:
            models_payload = _get_json("/v1/models")
        except (OSError, TimeoutError, urllib.error.URLError, ValueError, json.JSONDecodeError):
            return {
                "configured": True,
                "online": False,
                "detected": False,
                "model": model_name,
                "loras": [],
            }

        models = []
        if isinstance(models_payload, dict):
            if isinstance(models_payload.get("data"), list):
                models = models_payload["data"]
            elif isinstance(models_payload.get("models"), list):
                models = models_payload["models"]
        model_entry = next(
            (
                entry
                for entry in models
                if isinstance(entry, dict)
                and str(entry.get("id") or entry.get("model") or entry.get("name") or "")
                == str(model_name)
            ),
            None,
        )
        if not model_entry or not self._model_entry_has_lora_data(model_entry):
            return {
                "configured": True,
                "online": True,
                "detected": False,
                "model": model_name,
                "loras": [],
            }

        if not reload:
            saved = LORA_SETTINGS.value(str(model_name))
            saved_loras = self._normalize_saved_loras(saved)
            if saved_loras:
                return {
                    "configured": True,
                    "online": True,
                    "detected": True,
                    "model": model_name,
                    "loras": saved_loras,
                    "source": "saved",
                }

        try:
            adapters_payload = _get_json(
                "/lora-adapters",
                urllib.parse.urlencode({"model": model_name}),
            )
        except (OSError, TimeoutError, urllib.error.URLError, ValueError, json.JSONDecodeError) as error:
            return {
                "configured": True,
                "online": True,
                "detected": False,
                "model": model_name,
                "loras": [],
                "error": f"Could not load LoRA adapters: {error}",
            }

        loras = self._extract_lora_adapters(adapters_payload)
        return {
            "configured": True,
            "online": True,
            "detected": bool(loras),
            "model": model_name,
            "loras": loras,
            "source": "live",
        }

    @staticmethod
    def _normalize_saved_loras(saved):
        if not isinstance(saved, dict):
            return []
        items = saved.get("loras")
        if not isinstance(items, list):
            return []
        loras = []
        for item in items:
            if not isinstance(item, dict):
                continue
            raw_path = str(item.get("path") or item.get("name") or "").strip()
            if not raw_path:
                continue
            name = str(
                item.get("name") or Path(raw_path.replace("\\", "/")).name or raw_path
            ).strip()
            enabled = bool(item.get("enabled"))
            try:
                scale = float(item.get("scale", 0.0))
            except (TypeError, ValueError):
                scale = 0.0
            if not enabled:
                scale = 0.0
            entry = {
                "path": raw_path,
                "name": name,
                "enabled": enabled,
                "scale": round(scale, 1),
            }
            lora_id = item.get("id")
            if isinstance(lora_id, int) and not isinstance(lora_id, bool):
                entry["id"] = lora_id
            loras.append(entry)
        return loras

    def saved_llama_lora_settings(self, model_name):
        """Return saved LoRA settings for one model from the local database."""
        saved = LORA_SETTINGS.value(str(model_name or "").strip())
        return self._normalize_saved_loras(saved)

    def save_llama_lora_settings(self, model_name, loras):
        """Persist LoRA switch/scale settings for one llama.cpp model."""
        model_key = str(model_name or "").strip()
        if not model_key:
            raise ProviderValidationError("Model name is required.")
        if not isinstance(loras, list):
            raise ProviderValidationError("LoRA settings must be a list.")

        normalized = []
        for index, item in enumerate(loras):
            if not isinstance(item, dict):
                raise ProviderValidationError(f"LoRA entry {index + 1} is invalid.")
            raw_path = str(item.get("path") or item.get("name") or "").strip()
            if not raw_path:
                raise ProviderValidationError(
                    f"LoRA entry {index + 1} is missing a name."
                )
            name = str(
                item.get("name") or Path(raw_path.replace("\\", "/")).name or raw_path
            ).strip()
            enabled = bool(item.get("enabled"))
            try:
                scale = float(item.get("scale", 0.0))
            except (TypeError, ValueError) as error:
                raise ProviderValidationError(
                    f"LoRA scale for {name} is invalid."
                ) from error
            if not enabled:
                scale = 0.0
            entry = {
                "path": raw_path,
                "name": name,
                "enabled": enabled,
                "scale": round(scale, 1),
            }
            lora_id = item.get("id")
            if isinstance(lora_id, int) and not isinstance(lora_id, bool):
                entry["id"] = lora_id
            normalized.append(entry)

        payload = {"model": model_key, "loras": normalized}
        LORA_SETTINGS.value(model_key, payload)
        return payload

    def _llama_model_has_runtime_lora(self, model_name, timeout=None):
        """Return True when /v1/models reports a --lora arg for this model."""
        configuration = self.saved_connection("llama.cpp")
        if not configuration:
            return False
        models_url = self.catalog_client.models_url(
            configuration["ip"],
            configuration["port"],
        )
        parsed = urllib.parse.urlsplit(models_url)
        headers = {"Accept": "application/json"}
        api_key = configuration.get("api_key")
        if api_key:
            headers["Authorization"] = f"Bearer {api_key}"
        request = urllib.request.Request(
            urllib.parse.urlunsplit((parsed.scheme, parsed.netloc, "/v1/models", "", "")),
            headers=headers,
        )
        try:
            kwargs = {"timeout": timeout} if timeout is not None else {}
            with urllib.request.urlopen(request, **kwargs) as response:
                payload = json.load(response)
        except (OSError, TimeoutError, urllib.error.URLError, ValueError, json.JSONDecodeError):
            return False

        models = []
        if isinstance(payload, dict):
            if isinstance(payload.get("data"), list):
                models = payload["data"]
            elif isinstance(payload.get("models"), list):
                models = payload["models"]

        model_entry = next(
            (
                entry
                for entry in models
                if isinstance(entry, dict)
                and str(entry.get("id") or entry.get("model") or entry.get("name") or "")
                == str(model_name)
            ),
            None,
        )
        if not isinstance(model_entry, dict):
            return False
        status = model_entry.get("status")
        args = status.get("args") if isinstance(status, dict) else None
        if not isinstance(args, list):
            return False
        return any(str(arg) == "--lora" for arg in args)

    def _llama_lora_extra_body(self, provider, model, *, use_saved_lora=None):
        """Return llama.cpp LoRA request body from saved per-model settings."""
        if provider != "llama.cpp":
            return {}
        if not self._llama_model_has_runtime_lora(model):
            return {}

        if isinstance(use_saved_lora, dict) and isinstance(use_saved_lora.get("loras"), list):
            loras = self._normalize_saved_loras(use_saved_lora)
        else:
            saved = LORA_SETTINGS.value(str(model))
            loras = self._normalize_saved_loras(saved)
        if not loras:
            return {}
        payload = []
        for index, item in enumerate(loras):
            if use_saved_lora is False:
                scale = 0.0
            else:
                scale = float(item.get("scale", 0.0)) if item.get("enabled") else 0.0
            entry = {"scale": round(scale, 1)}
            lora_id = item.get("id")
            if isinstance(lora_id, int) and not isinstance(lora_id, bool):
                entry["id"] = lora_id
            else:
                entry["id"] = index
            name = str(item.get("name") or "").strip()
            if name:
                entry["name"] = name
            payload.append(entry)
        return {"lora": payload}

    @staticmethod
    def _model_entry_has_lora_data(entry):
        if not isinstance(entry, dict):
            return False
        for key in ("loras", "lora_adapters", "lora"):
            value = entry.get(key)
            if isinstance(value, list) and value:
                return True
        return bool(re.search(r"--lora\b", json.dumps(entry), flags=re.IGNORECASE))

    @staticmethod
    def _extract_lora_adapters(payload):
        if isinstance(payload, list):
            items = payload
        elif isinstance(payload, dict):
            items = None
            for key in ("lora_adapters", "adapters", "data"):
                value = payload.get(key)
                if isinstance(value, list):
                    items = value
                    break
            if items is None:
                items = []
        else:
            items = []

        loras = []
        for item in items:
            if not isinstance(item, dict):
                continue
            raw_path = str(item.get("path") or item.get("name") or item.get("id") or "").strip()
            if not raw_path:
                continue
            entry = {
                "path": raw_path,
                "name": Path(raw_path.replace("\\", "/")).name or raw_path,
            }
            lora_id = item.get("id")
            if isinstance(lora_id, int) and not isinstance(lora_id, bool):
                entry["id"] = lora_id
            loras.append(entry)
        return loras

    def _completion_context(self, provider):
        """Return SDK inputs shared by all completion entry points."""
        configuration = self.saved_connection(provider)
        if not configuration:
            raise ProviderValidationError("Provider is not configured")
        base_url = self.catalog_client.api_base_url(
            configuration["ip"], configuration["port"]
        )
        return self.spec(provider), configuration, base_url

    @staticmethod
    def _stateless_prompt_messages(system_prompt, user_prompt):
        """Build a fresh system/user pair for benchmark generation and runs.

        Benchmark work is request-scoped: prior user requests and assistant
        answers must never be appended here, so every call starts clean.
        """
        return [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": user_prompt},
        ]

    def chat_completion(self, provider, model, system_prompt, user_prompt, timeout=300):
        """Send a chat completion request and return the assistant text."""
        spec, configuration, base_url = self._completion_context(provider)
        messages = self._stateless_prompt_messages(system_prompt, user_prompt)
        if self._uses_cli_runtime(provider, configuration):
            content, _usage = self._cli_runtime_completion(
                provider,
                model,
                messages,
                timeout,
            )
            return content
        content, _usage = self.catalog_client.sdk_client.chat_completion(
            spec,
            configuration.get("api_key"),
            model,
            messages,
            base_url,
            timeout=timeout,
        )
        return content

    def chat_completion_stream(
        self, provider, model, system_prompt, user_prompt, timeout=300
    ):
        """Yield assistant text chunks while the provider writes the reply."""
        messages = self._stateless_prompt_messages(system_prompt, user_prompt)
        yield from self.chat_completion_with_params_stream(
            provider,
            model,
            messages,
            None,
            None,
            None,
            timeout=timeout,
        )

    def benchmark_generation_stream(
        self,
        provider,
        model,
        system_prompt,
        user_prompt,
        *,
        temperature=None,
        top_p=None,
        top_k=None,
        min_p=None,
        seed=None,
        extra_parameters=None,
        timeout=300,
        use_saved_lora=None,
        messages=None,
    ):
        """Stream one tool-free benchmark creation request."""
        if messages is None:
            messages = self._stateless_prompt_messages(
                system_prompt,
                user_prompt,
            )
        yield from self.chat_completion_with_params_stream(
            provider,
            model,
            messages,
            temperature,
            top_p,
            top_k,
            min_p=min_p,
            seed=seed,
            extra_parameters=extra_parameters,
            timeout=timeout,
            use_saved_lora=use_saved_lora,
        )

    @staticmethod
    def _token_count(usage, *keys):
        if not isinstance(usage, dict):
            return None
        for key in keys:
            value = usage.get(key)
            if isinstance(value, bool) or value is None:
                continue
            if isinstance(value, int):
                return value
            if isinstance(value, float) and value.is_integer():
                return int(value)
        return None

    def benchmark_run_completion(
        self,
        provider,
        model,
        system_prompt,
        user_prompt,
        *,
        temperature=None,
        top_p=None,
        top_k=None,
        min_p=None,
        seed=None,
        extra_parameters=None,
        timeout=600,
    ):
        """Run one stateless, tool-free benchmark request with page settings."""
        messages = self._stateless_prompt_messages(system_prompt, user_prompt)
        content, usage = self.chat_completion_with_params(
            provider,
            model,
            messages,
            temperature,
            top_p,
            top_k,
            min_p=min_p,
            seed=seed,
            extra_parameters=extra_parameters,
            timeout=timeout,
        )
        return content, usage

    @staticmethod
    def _sampling_parameters(
        temperature,
        top_p,
        top_k,
        max_tokens,
        min_p=None,
        repeat_penalty=None,
        repeat_last_n=None,
        dry_multiplier=None,
        seed=None,
    ):
        parameters = {
            "temperature": temperature,
            "top_p": top_p,
            "top_k": top_k,
            "max_tokens": max_tokens,
            "min_p": min_p,
            "repeat_penalty": repeat_penalty,
            "repeat_last_n": repeat_last_n,
            "dry_multiplier": dry_multiplier,
            "seed": seed,
        }
        return {
            key: value for key, value in parameters.items() if value is not None
        }

    @staticmethod
    def local_extra_parameters(provider, extra_parameters):
        """Return supported local sampling overrides mapped to request keys."""
        if provider not in ("llama.cpp", "vllm") or not extra_parameters:
            return {}
        spec = PROVIDER_SPECS[provider]
        mapping = dict(spec.extra_body_parameters)
        result = {}
        for key, value in extra_parameters.items():
            if key not in LOCAL_MODEL_PARAMETER_KEYS or value is None:
                continue

            if key in {"max_tokens", "n_predict"}:
                try:
                    numeric = float(value)
                except (TypeError, ValueError):
                    numeric = None
                if numeric is not None and numeric <= 0:
                    continue
            result[mapping.get(key, key)] = value
        if (
            provider == "llama.cpp"
            and isinstance(extra_parameters.get("enable_thinking"), bool)
        ):
            result["chat_template_kwargs"] = {
                "enable_thinking": extra_parameters["enable_thinking"]
            }
        if (
            provider == "llama.cpp"
            and isinstance(extra_parameters.get("cache_prompt"), bool)
        ):
            result["cache_prompt"] = extra_parameters["cache_prompt"]
        return result

    def chat_completion_with_params(
        self, provider, model, messages, temperature, top_p, top_k, max_tokens=None,
        min_p=None, repeat_penalty=None, repeat_last_n=None,
        dry_multiplier=None, seed=None, timeout=300, extra_parameters=None,
        attachments=None,
        documents=None,
        use_saved_lora=None,
    ):
        """Send a chat history with provider-specific parameter handling."""
        spec, configuration, base_url = self._completion_context(provider)
        if self._uses_cli_runtime(provider, configuration):
            return self._cli_runtime_completion(
                provider,
                model,
                messages,
                timeout,
                attachments=attachments,
                documents=documents,
            )
        parameters = self._sampling_parameters(
            temperature,
            top_p,
            top_k,
            max_tokens,
            min_p=min_p,
            repeat_penalty=repeat_penalty,
            repeat_last_n=repeat_last_n,
            dry_multiplier=dry_multiplier,
            seed=seed,
        )
        tab_lora = None
        if isinstance(extra_parameters, dict):
            tab_lora = extra_parameters.pop("_tab_lora_settings", None)
        effective_use_saved_lora = tab_lora if tab_lora is not None else use_saved_lora
        extra_body = {
            **self.local_extra_parameters(provider, extra_parameters),
            **self._llama_lora_extra_body(provider, model, use_saved_lora=effective_use_saved_lora),
        }
        content, usage = self.catalog_client.sdk_client.chat_completion(
            spec,
            configuration.get("api_key"),
            model,
            messages,
            base_url,
            parameters=parameters,
            timeout=timeout,
            extra_body=extra_body,
            attachments=attachments,
            documents=documents,
        )
        return content, self._usage_with_speculative_type(
            provider, model, usage
        )

    def _usage_with_speculative_type(self, provider, model, usage):
        """Annotate draft-token usage with the configured decoder type."""
        if not isinstance(usage, dict) or not usage.get("mtp_used"):
            return usage
        result = dict(usage)
        parameter_key = f"{provider}::{model}"
        saved = self.parameters.value(parameter_key)
        speculative_type = self._display_speculative_type(saved)
        if not speculative_type and provider == "llama.cpp":
            detected = self._detect_llama_speculative_type(model)
            speculative_type = detected or ""
            if speculative_type:
                merged = dict(saved) if isinstance(saved, dict) else {}
                merged["mtp"] = True
                merged["speculative_type"] = speculative_type
                self.parameters.value(parameter_key, merged)
        result["speculative_type"] = speculative_type or "mtp"
        return result

    def chat_completion_with_tools(
        self,
        provider,
        model,
        messages,
        tools,
        temperature,
        top_p,
        top_k,
        max_tokens=None,
        min_p=None,
        repeat_penalty=None,
        repeat_last_n=None,
        dry_multiplier=None,
        seed=None,
        timeout=300,
        extra_parameters=None,
        attachments=None,
        documents=None,
        use_saved_lora=None,
    ):
        """Return one OpenAI-compatible completion with structured tool calls."""
        spec, configuration, base_url = self._completion_context(provider)
        if self._uses_cli_runtime(provider, configuration):
            raise ProviderValidationError(
                "CLI mode does not support Cairnmark MCP tool calls"
            )
        if spec.sdk_client != "openai":
            raise ProviderValidationError(
                f"{spec.display_name} does not support CairnMark MCP tool calls"
            )
        parameters = self._sampling_parameters(
            temperature,
            top_p,
            top_k,
            max_tokens,
            min_p=min_p,
            repeat_penalty=repeat_penalty,
            repeat_last_n=repeat_last_n,
            dry_multiplier=dry_multiplier,
            seed=seed,
        )
        sdk = self.catalog_client.sdk_client
        kwargs = sdk._provided_parameters(
            parameters,
            {
                "temperature": "temperature",
                "top_p": "top_p",
                "max_tokens": "max_tokens",
            },
        )
        body_parameters = {
            **sdk._extra_body(spec, parameters),
            **self.local_extra_parameters(provider, extra_parameters),
            **self._llama_lora_extra_body(provider, model, use_saved_lora=use_saved_lora),
        }
        combined_attachments = list(attachments or [])
        for document in (documents or []):
            combined_attachments.append(
                {
                    "type": "document",
                    "data": document.get("content", ""),
                    "mime_type": document.get("mime_type", "text/plain"),
                    "original_name": document.get("filename", "document"),
                }
            )
        if combined_attachments:
            messages = sdk._openai_messages_with_attachments(
                messages,
                combined_attachments,
            )
        if body_parameters:
            kwargs["extra_body"] = body_parameters
        client_options = {
            "api_key": configuration.get("api_key") or "not-needed",
            "base_url": base_url,
            "timeout": timeout,
            "default_headers": dict(spec.catalog_headers) or None,
        }
        if spec.local:
            client_options["max_retries"] = 0
        with sdk.openai_factory(
            **client_options,
        ) as client:
            kwargs = sdk._supported_kwargs(
                client.chat.completions.create,
                kwargs,
            )
            response = client.chat.completions.create(
                model=model,
                messages=messages,
                tools=tools,
                tool_choice="auto",
                **kwargs,
            )

        message = response.choices[0].message
        normalized_calls = []
        for index, tool_call in enumerate(
            getattr(message, "tool_calls", None) or []
        ):
            function = getattr(tool_call, "function", None)
            normalized_calls.append(
                {
                    "id": str(
                        getattr(tool_call, "id", None) or f"call_{index}"
                    ),
                    "type": "function",
                    "function": {
                        "name": str(getattr(function, "name", "")),
                        "arguments": str(
                            getattr(function, "arguments", "{}") or "{}"
                        ),
                    },
                }
            )
        message_text = sdk._message_text(message.content)
        if not normalized_calls:
            recovered_call = self._raw_tool_call(message_text, tools)
            if recovered_call is not None:
                normalized_calls.append(recovered_call)
                message_text = ""
        usage = response.usage
        result_usage = {
            "prompt_tokens": getattr(usage, "prompt_tokens", 0) if usage else 0,
            "completion_tokens": (
                getattr(usage, "completion_tokens", 0) if usage else 0
            ),
        }
        mtp_stats = sdk.response_mtp_stats(response)
        if mtp_stats:
            result_usage.update(mtp_stats)
        return {
            "role": "assistant",
            "content": message_text,
            "tool_calls": normalized_calls,
        }, self._usage_with_speculative_type(provider, model, result_usage)

    def chat_completion_with_params_stream(
        self, provider, model, messages, temperature, top_p, top_k, max_tokens=None,
        min_p=None, repeat_penalty=None, repeat_last_n=None,
        dry_multiplier=None, seed=None, timeout=300, extra_parameters=None,
        attachments=None,
        documents=None,
        use_saved_lora=None,
    ):
        """Yield chat response chunks as they are produced by the provider."""
        spec, configuration, base_url = self._completion_context(provider)
        if self._uses_cli_runtime(provider, configuration):
            content, usage = self._cli_runtime_completion(
                provider,
                model,
                messages,
                timeout,
                attachments=attachments,
                documents=documents,
            )
            if content:
                yield {"type": "chunk", "text": content}
            yield {"type": "done", "usage": usage}
            return
        tab_lora = None
        if isinstance(extra_parameters, dict):
            tab_lora = extra_parameters.pop("_tab_lora_settings", None)
        effective_use_saved_lora = tab_lora if tab_lora is not None else use_saved_lora
        extra_body = {
            **self.local_extra_parameters(provider, extra_parameters),
            **self._llama_lora_extra_body(provider, model, use_saved_lora=effective_use_saved_lora),
        }
        parameters = self._sampling_parameters(
            temperature,
            top_p,
            top_k,
            max_tokens,
            min_p=min_p,
            repeat_penalty=repeat_penalty,
            repeat_last_n=repeat_last_n,
            dry_multiplier=dry_multiplier,
            seed=seed,
        )
        api_key = configuration.get("api_key")
        system_text, conversation = self.catalog_client.sdk_client._system_and_messages(
            messages
        )
        accumulated = ""

        def finish(usage, fallback=False):
            if not usage:
                usage = {"prompt_tokens": 0, "completion_tokens": 0}
            if not usage.get("completion_tokens") and accumulated:
                usage = {
                    "prompt_tokens": usage.get("prompt_tokens", 0),
                    "completion_tokens": max(1, len(accumulated) // 4),
                    "mtp_used": bool(usage.get("mtp_used")),
                    "mtp_draft_tokens": usage.get("mtp_draft_tokens", 0),
                    "mtp_accepted_tokens": usage.get(
                        "mtp_accepted_tokens", 0
                    ),
                }
            return self._usage_with_speculative_type(provider, model, usage)


        if spec.sdk_client == "openai":
            kwargs = self.catalog_client.sdk_client._provided_parameters(
                parameters,
                {
                    "temperature": "temperature",
                    "top_p": "top_p",
                    "max_tokens": "max_tokens",
                },
            )
            body_parameters = {
                **self.catalog_client.sdk_client._extra_body(spec, parameters),
                **extra_body,
            }
            combined_attachments = list(attachments or [])
            for document in (documents or []):
                combined_attachments.append(
                    {
                        "type": "document",
                        "data": document.get("content", ""),
                        "mime_type": document.get("mime_type", "text/plain"),
                        "original_name": document.get("filename", "document"),
                    }
                )
            if combined_attachments:
                messages = self.catalog_client.sdk_client._openai_messages_with_attachments(
                    messages, combined_attachments
                )
            if body_parameters:
                kwargs["extra_body"] = body_parameters
            factory = self.catalog_client.sdk_client.openai_factory
            try:
                with factory(
                    api_key=api_key or "not-needed",
                    base_url=base_url,
                    timeout=timeout,
                    default_headers=dict(spec.catalog_headers) or None,
                ) as client:
                    usage = {"prompt_tokens": 0, "completion_tokens": 0}
                    stream = None
                    kwargs = self.catalog_client.sdk_client._supported_kwargs(
                        client.chat.completions.create,
                        kwargs,
                    )
                    try:
                        stream = client.chat.completions.create(
                            model=model,
                            messages=messages,
                            stream=True,
                            stream_options={"include_usage": True},
                            **kwargs,
                        )
                    except Exception:
                        stream = client.chat.completions.create(
                            model=model,
                            messages=messages,
                            stream=True,
                            **kwargs,
                        )
                    for chunk in stream:
                        mtp_stats = (
                            self.catalog_client.sdk_client.response_mtp_stats(
                                chunk
                            )
                        )
                        if mtp_stats:
                            usage.update(mtp_stats)
                        choices = getattr(chunk, "choices", None) or []
                        if choices:
                            delta = getattr(
                                choices[0].delta, "content", None
                            )
                            if delta:
                                accumulated += delta
                                yield {"type": "chunk", "text": delta}
                        chunk_usage = getattr(chunk, "usage", None)
                        if chunk_usage is not None:
                            usage = {
                                "prompt_tokens": getattr(
                                    chunk_usage, "prompt_tokens", 0
                                ),
                                "completion_tokens": getattr(
                                    chunk_usage, "completion_tokens", 0
                                ),
                                "mtp_used": bool(usage.get("mtp_used")),
                                "mtp_draft_tokens": usage.get(
                                    "mtp_draft_tokens", 0
                                ),
                                "mtp_accepted_tokens": usage.get(
                                    "mtp_accepted_tokens", 0
                                ),
                            }
                    yield {"type": "done", "usage": finish(usage)}
                    return
            except Exception:
                pass


        if spec.sdk_client == "anthropic":
            try:
                kwargs = self.catalog_client.sdk_client._provided_parameters(
                    parameters,
                    {
                        "temperature": "temperature",
                        "top_p": "top_p",
                    },
                )
                max_tokens = (
                    parameters.get("max_tokens") if parameters else None
                )
                with self.catalog_client.sdk_client.anthropic_factory(
                    api_key=api_key,
                    timeout=timeout,
                ) as client:
                    usage = {"prompt_tokens": 0, "completion_tokens": 0}
                    stream_conversation = conversation
                    if attachments:
                        stream_conversation = (
                            self.catalog_client.sdk_client._anthropic_messages_with_attachments(
                                conversation, attachments
                            )
                        )
                    kwargs = self.catalog_client.sdk_client._supported_kwargs(
                        client.messages.stream,
                        kwargs,
                    )
                    with client.messages.stream(
                        model=model,
                        max_tokens=8192 if max_tokens is None else max_tokens,
                        system=system_text,
                        messages=stream_conversation,
                        **kwargs,
                    ) as stream:
                        for text in stream.text_stream:
                            if text:
                                accumulated += text
                                yield {"type": "chunk", "text": text}
                        final = stream.get_final_message()
                        usage = {
                            "prompt_tokens": getattr(
                                getattr(final, "usage", None),
                                "input_tokens",
                                0,
                            ),
                            "completion_tokens": getattr(
                                getattr(final, "usage", None),
                                "output_tokens",
                                0,
                            ),
                        }
                    yield {"type": "done", "usage": finish(usage)}
                    return
            except Exception:
                pass


        if spec.sdk_client == "google":
            try:
                sdk = self.catalog_client.sdk_client
                google_system, google_input, generation_config = (
                    sdk._google_interaction_request(
                        messages,
                        parameters,
                        attachments,
                    )
                )
                options = google_types.HttpOptions(
                    api_version="v1beta",
                    timeout=int(timeout * 1000),
                )
                kwargs = {
                    "model": sdk._google_model_name(model),
                    "input": google_input,
                    "generation_config": generation_config,
                    "store": False,
                    "stream": True,
                }
                if google_system:
                    kwargs["system_instruction"] = google_system
                usage = {"prompt_tokens": 0, "completion_tokens": 0}
                with sdk.google_factory(
                    api_key=api_key,
                    http_options=options,
                ) as client:
                    for event in client.interactions.create(**kwargs):
                        event_type = getattr(event, "event_type", "")
                        delta = getattr(event, "delta", None)
                        if (
                            event_type == "step.delta"
                            and getattr(delta, "type", "") == "text"
                        ):
                            text = str(getattr(delta, "text", "") or "")
                            if text:
                                accumulated += text
                                yield {"type": "chunk", "text": text}
                        elif event_type == "interaction.completed":
                            interaction = getattr(event, "interaction", None)
                            usage_meta = getattr(interaction, "usage", None)
                            usage = {
                                "prompt_tokens": getattr(
                                    usage_meta, "total_input_tokens", 0
                                ),
                                "completion_tokens": getattr(
                                    usage_meta, "total_output_tokens", 0
                                ),
                            }
                yield {"type": "done", "usage": finish(usage)}
                return
            except Exception:
                pass


        if spec.sdk_client == "mistral":
            try:
                kwargs = self.catalog_client.sdk_client._provided_parameters(
                    parameters,
                    {
                        "temperature": "temperature",
                        "top_p": "top_p",
                        "top_k": "top_k",
                        "max_tokens": "max_tokens",
                    },
                )
                usage = {"prompt_tokens": 0, "completion_tokens": 0}
                if attachments:
                    messages = self.catalog_client.sdk_client._openai_messages_with_attachments(
                        messages, attachments
                    )
                with self.catalog_client.sdk_client.mistral_factory(
                    api_key=api_key,
                    timeout_ms=int(timeout * 1000),
                ) as client:
                    kwargs = self.catalog_client.sdk_client._supported_kwargs(
                        client.chat.stream,
                        kwargs,
                    )
                    for chunk in client.chat.stream(
                        model=model,
                        messages=messages,
                        **kwargs,
                    ):
                        data = getattr(chunk, "data", chunk)
                        choices = getattr(data, "choices", None) or []
                        if choices:
                            delta = getattr(
                                getattr(choices[0], "delta", None),
                                "content",
                                None,
                            )
                            if delta:
                                accumulated += delta
                                yield {"type": "chunk", "text": delta}
                        chunk_usage = getattr(data, "usage", None)
                        if chunk_usage is not None:
                            usage = {
                                "prompt_tokens": getattr(
                                    chunk_usage, "prompt_tokens", 0
                                ),
                                "completion_tokens": getattr(
                                    chunk_usage, "completion_tokens", 0
                                ),
                            }
                yield {"type": "done", "usage": finish(usage)}
                return
            except Exception:
                pass


        if spec.sdk_client == "openrouter":
            try:
                kwargs = self.catalog_client.sdk_client._provided_parameters(
                    parameters,
                    {
                        "temperature": "temperature",
                        "top_p": "top_p",
                        "top_k": "top_k",
                        "max_tokens": "max_tokens",
                    },
                )
                usage = {"prompt_tokens": 0, "completion_tokens": 0}
                if attachments:
                    messages = self.catalog_client.sdk_client._openai_messages_with_attachments(
                        messages, attachments
                    )
                with self.catalog_client.sdk_client.openrouter_factory(
                    api_key=api_key,
                    timeout_ms=int(timeout * 1000),
                ) as client:
                    kwargs = self.catalog_client.sdk_client._supported_kwargs(
                        client.chat.send,
                        kwargs,
                    )
                    response = client.chat.send(
                        model=model,
                        messages=messages,
                        stream=True,
                        **kwargs,
                    )
                    for chunk in response:
                        choices = getattr(chunk, "choices", None) or []
                        if choices:
                            delta = getattr(
                                getattr(choices[0], "delta", None),
                                "content",
                                None,
                            )
                            if delta:
                                accumulated += delta
                                yield {"type": "chunk", "text": delta}
                        chunk_usage = getattr(chunk, "usage", None)
                        if chunk_usage is not None:
                            usage = {
                                "prompt_tokens": getattr(
                                    chunk_usage, "prompt_tokens", 0
                                ),
                                "completion_tokens": getattr(
                                    chunk_usage, "completion_tokens", 0
                                ),
                            }
                yield {"type": "done", "usage": finish(usage)}
                return
            except Exception:
                pass


        if spec.sdk_client == "xai":
            try:
                factories = {
                    "system": xai_system,
                    "user": xai_user,
                    "assistant": xai_assistant,
                }
                native_messages = [
                    factories[m.get("role", "user")](str(m.get("content", "")))
                    for m in messages
                    if m.get("role", "user") in factories
                ]
                kwargs = self.catalog_client.sdk_client._provided_parameters(
                    parameters,
                    {
                        "temperature": "temperature",
                        "top_p": "top_p",
                        "max_tokens": "max_tokens",
                    },
                )
                usage = {"prompt_tokens": 0, "completion_tokens": 0}
                client = self.catalog_client.sdk_client.xai_factory(
                    api_key=api_key, timeout=timeout
                )
                try:
                    kwargs = self.catalog_client.sdk_client._supported_kwargs(
                        client.chat.create,
                        kwargs,
                    )
                    chat = client.chat.create(
                        model=model,
                        messages=native_messages,
                        **kwargs,
                    )
                    for response, chunk in chat.stream():
                        text = getattr(chunk, "content", None)
                        if text:
                            accumulated += text
                            yield {"type": "chunk", "text": text}
                        if getattr(response, "usage", None) is not None:
                            usage = {
                                "prompt_tokens": getattr(
                                    response.usage, "prompt_tokens", 0
                                ),
                                "completion_tokens": getattr(
                                    response.usage, "completion_tokens", 0
                                ),
                            }
                finally:
                    client.close()
                yield {"type": "done", "usage": finish(usage)}
                return
            except Exception:
                pass


        content, usage = self.catalog_client.sdk_client.chat_completion(
            spec,
            api_key,
            model,
            messages,
            base_url,
            parameters=parameters,
            timeout=timeout,
        )
        if content:
            accumulated = content
            yield {"type": "chunk", "text": content}
        yield {"type": "done", "usage": finish(usage or {})}

    def update_state(self, provider, enabled):
        """Persist an enabled state after validating live availability."""
        spec = self.spec(provider)
        if not isinstance(enabled, bool):
            raise ProviderValidationError("Valid provider state is required")
        configuration = self.saved_connection(provider)
        if not configuration:
            raise ProviderConflictError("Set up and save this provider first")

        if enabled:
            if self._uses_cli_runtime(provider, configuration):
                if not self.cli_runtime.is_available(provider):
                    self.models.set_enabled(provider, False)
                    raise ProviderConflictError("Provider CLI is unavailable")
                self.models.set_enabled(provider, True)
                return {"provider": provider, "enabled": True}
            try:
                live_models = self._fetch_catalog(provider, configuration, timeout=2)
            except CATALOG_ERRORS as error:
                self.models.set_enabled(provider, False)
                raise ProviderConflictError("Provider server is offline") from error

            summary = self.models.summary(provider)
            valid_models = (
                len(live_models) == 1
                if spec.single_live_model
                else summary["total"] > 0
            )
            if not valid_models:
                self.models.set_enabled(provider, False)
                raise ProviderConflictError("Save a valid model configuration first")

        self.models.set_enabled(provider, enabled)
        return {"provider": provider, "enabled": enabled}

    def update_opencode_cli_state(self, enabled):
        """Persist OpenCode CLI transport state after checking installation."""
        if not isinstance(enabled, bool):
            raise ProviderValidationError("Valid OpenCode CLI state is required")
        configuration = self.saved_connection("opencode")
        if enabled and not self.opencode_runtime.is_available():
            if configuration:
                self.models.set_via_cli("opencode", False)
            raise ProviderConflictError(
                "OpenCode CLI is not installed or is unavailable on PATH"
            )
        if not configuration:
            if not enabled:
                return {
                    "provider": "opencode",
                    "via_cli": False,
                    "cli_available": self.opencode_runtime.is_available(),
                }
            spec = self.spec("opencode")
            self.models.provider(
                "opencode",
                {
                    "ip": spec.fixed_endpoint,
                    "port": spec.fixed_port,
                    "api_key": None,
                },
            )
        self.models.set_via_cli("opencode", enabled)
        return {
            "provider": "opencode",
            "via_cli": enabled,
            "cli_available": self.opencode_runtime.is_available(),
        }

    @staticmethod
    def _raw_tool_call(content, tools):
        """Recover one llama.cpp tool call emitted as visible template text."""
        text = str(content or "").strip()
        allowed_names = {
            str(item.get("function", {}).get("name") or "")
            for item in tools
            if isinstance(item, dict)
        }

        def allowed_name(value):
            if value in allowed_names:
                return value
            stable_name = re.sub(r"__[0-9a-f]{8}$", "", value)
            matching_names = [
                candidate
                for candidate in allowed_names
                if re.sub(r"__[0-9a-f]{8}$", "", candidate) == stable_name
            ]
            return matching_names[0] if len(matching_names) == 1 else None

        xml_match = re.fullmatch(
            r"<tool_call>\s*<function=([A-Za-z0-9_.:-]+)>"
            r"(.*?)</function>\s*</tool_call>",
            text,
            flags=re.DOTALL,
        )
        if xml_match:
            name = allowed_name(xml_match.group(1))
            if name is None:
                return None
            body = xml_match.group(2)
            parameters = re.findall(
                r"<parameter=([A-Za-z_][A-Za-z0-9_-]*)>"
                r"(.*?)</parameter>",
                body,
                flags=re.DOTALL,
            )
            residual = re.sub(
                r"<parameter=[A-Za-z_][A-Za-z0-9_-]*>.*?</parameter>",
                "",
                body,
                flags=re.DOTALL,
            )
            if residual.strip() or not parameters:
                return None
            arguments = {}
            for key, raw_value in parameters:
                value = raw_value.strip()
                try:
                    arguments[key] = json.loads(value)
                except json.JSONDecodeError:
                    arguments[key] = value
            return {
                "id": "recovered_tool_call",
                "type": "function",
                "function": {
                    "name": name,
                    "arguments": json.dumps(arguments, ensure_ascii=False),
                },
            }

        match = re.fullmatch(
            r"<\|tool_call>call:([A-Za-z0-9_.:-]+)(\{.*\})<tool_call\|>",
            text,
            flags=re.DOTALL,
        )
        if not match:
            return None
        name, raw_arguments = match.groups()
        name = allowed_name(name)
        if name is None:
            return None
        quote_marker = re.escape('<|"|>')
        normalized = re.sub(
            rf"{quote_marker}(.*?){quote_marker}",
            lambda value: json.dumps(value.group(1), ensure_ascii=False),
            raw_arguments,
            flags=re.DOTALL,
        )
        normalized = re.sub(
            r"([{,])\s*([A-Za-z_][A-Za-z0-9_-]*)\s*:",
            r'\1"\2":',
            normalized,
        )
        try:
            arguments = json.loads(normalized)
        except json.JSONDecodeError:
            return None
        if not isinstance(arguments, dict):
            return None
        return {
            "id": "recovered_tool_call",
            "type": "function",
            "function": {
                "name": name,
                "arguments": json.dumps(arguments, ensure_ascii=False),
            },
        }
