"""Chat interface context and message handling for the home page."""

import base64
import io
import json
import math
import re
import sqlite3
import threading
import time
import urllib.error
import urllib.parse
import urllib.request
import uuid
from dataclasses import replace
from functools import partialmethod
from pathlib import Path

from flask import (
    Response,
    current_app,
    jsonify,
    request,
    send_file,
    send_from_directory,
    stream_with_context,
    url_for,
)

from config import PROJECT_ROOT

from models.chat_settings import (
    AUTO_COMPACT_THRESHOLD_MAX,
    AUTO_COMPACT_THRESHOLD_MIN,
    CHAT_SETTINGS,
    DEFAULT_AUTO_COMPACT_THRESHOLD,
    DEFAULT_MINERU_TIMEOUT,
    MINERU_TIMEOUT_MAX,
    MINERU_TIMEOUT_MIN,
    VIDEO_FPS_VALUES,
)
from models.chat_storage import CHAT_HISTORY
from models.mcp_settings import MCP_SETTINGS
from models.model_quality import MODEL_QUALITY, normalize_rating
from services.chat_attachments import AttachmentProcessingError
from services.chat_exports import ChatExportRepository
from services.chat_media import CHAT_MEDIA
from services.chat_previews import ChatPreviewStore
from services.chat_requests import CHAT_PARAMETER_FIELDS, ChatRequestWorkflow
from services.chat_tags import ChatTagService, normalize_tags
from services.chat_tools import ChatToolService
from services.agent_skills import (
    USER_SKILLS_DIR,
    build_skill_prompts,
    list_skills,
)
from services.document_previews import DOCUMENT_PREVIEWS, DocumentPreviewError
from services.document_processing import (
    MINERU_DOCUMENTS,
    DocumentProcessingError,
)
from services.external_images import ExternalImageError, ExternalImageService
from services.html_code_previews import (
    HtmlCodePreviewService,
    extract_html_code_blocks,
)
from services.languagetool_service import (
    LanguageToolServiceError,
    apply_corrections,
    check_text,
)
from services.mcp_services import (
    MCP_NAME_PATTERN,
    McpServiceRegistry,
    apply_mcp_schema_runtime_settings,
)
from services.model_providers import (
    ModelProviderService,
    ProviderOfflineError,
    ProviderValidationError,
)
from services.response_guard import inspect_model_response
from services.table_exports import TABLE_EXPORTS, TableExportError
from services.response_exports import RESPONSE_EXPORTS, ResponseExportError
from services.webpage_previews import WebpagePreviewService


_SEARCH_STOPWORDS = None
_SEARCH_STOPWORDS_MTIME = None


def _load_search_stopwords():
    """Load exact-search stopwords from static/search-stopwords.txt."""
    global _SEARCH_STOPWORDS, _SEARCH_STOPWORDS_MTIME
    path = Path(current_app.static_folder or (Path(current_app.root_path) / "static")) / "search-stopwords.txt"
    try:
        mtime = path.stat().st_mtime
    except OSError:
        _SEARCH_STOPWORDS, _SEARCH_STOPWORDS_MTIME = set(), None
        return _SEARCH_STOPWORDS
    if _SEARCH_STOPWORDS is not None and _SEARCH_STOPWORDS_MTIME == mtime:
        return _SEARCH_STOPWORDS
    words = set()
    try:
        for line in path.read_text(encoding="utf-8").splitlines():
            line = line.strip().lower()
            if not line or line.startswith("#"):
                continue
            words.add(line)
    except OSError:
        words = set()
    _SEARCH_STOPWORDS, _SEARCH_STOPWORDS_MTIME = words, mtime
    return _SEARCH_STOPWORDS


class ChatController:
    """Provide chat context and handle chat messages."""

    def __init__(
        self,
        service=None,
        preview_store=None,
        request_workflow=None,
        export_repository=None,
        tool_service=None,
        external_image_service=None,
        webpage_preview_service=None,
        html_preview_service=None,
        history_repository=None,
        media_service=None,
        document_preview_service=None,
        quality_repository=None,
        tag_service=None,
        table_export_service=None,
        document_processing_service=None,
    ):
        self.service = service or ModelProviderService()
        self.history = history_repository or CHAT_HISTORY
        self.previews = preview_store or ChatPreviewStore()
        self.requests = request_workflow or ChatRequestWorkflow(
            self.service,
            history=self.history,
        )
        self.exports = export_repository or ChatExportRepository()
        self.mcp_settings = MCP_SETTINGS
        self.tools = tool_service
        self.external_images = external_image_service or ExternalImageService()
        self.webpages = webpage_preview_service or WebpagePreviewService(self.previews)
        self.html_previews = html_preview_service or HtmlCodePreviewService(self.previews)
        self.media = media_service or CHAT_MEDIA
        self.document_previews = document_preview_service or DOCUMENT_PREVIEWS
        self.quality = quality_repository or MODEL_QUALITY
        self.tag_service = tag_service or ChatTagService()
        self.table_exports = table_export_service or TABLE_EXPORTS
        self.document_processing = (
            document_processing_service or MINERU_DOCUMENTS
        )

    def _record_failed_response(
        self,
        error,
        elapsed,
        provider,
        model,
        chat_request,
        request_body,
        parent=None,
        delete_user_message=False,
        weighted_history_used=False,
    ):
        """Build a failed-response payload without persisting failed chat rows."""
        error_message = str(error).strip() or "The model request failed."
        response_text = f"Request failed: {error_message}"
        usage = {"prompt_tokens": 0, "completion_tokens": 0}
        model_context_window = self._model_context_window(provider, model)
        if delete_user_message and parent:
            try:
                self.history.delete_message(parent)
            except Exception:
                current_app.logger.exception(
                    "Could not delete failed user message id=%s", parent
                )
        payload = self.requests.result_payload(
            response_text,
            elapsed,
            usage,
            provider,
            model,
            chat_request,
            request_body,
            event_type="error",
        )
        payload["error"] = error_message
        payload["is_error"] = True
        payload["model_context_window"] = model_context_window
        payload["user_message_id"] = parent
        payload["weighted_history_used"] = bool(weighted_history_used)
        return payload

    def _active_attachments(self):
        """Return accordion items from the active tab's chat body only."""
        return self.media.items_from_messages(self.history.messages())

    def _active_tab_uuid(self):
        """Return the tab UUID bound to this request, or None for legacy calls."""
        return self.history.active_tab_uuid

    def _model_threat_detection(self, provider, model, enabled=None):
        """Read or save response detection through the provider service."""
        operation = getattr(self.service, "model_threat_detection", None)
        if callable(operation):
            return operation(provider, model, enabled)
        return True if enabled is None else enabled

    def context(self):
        settings = CHAT_SETTINGS.form()
        self.media.ensure_backfilled(self.history)
        chat_tabs = []
        tabs = self.history.content_tabs()
        if tabs:
            self.media.assign_legacy_active_tabs(self.history, tabs)
            active_tab_uuid = self.history.active_tab()
        else:
            tabs = [{"uuid": str(uuid.uuid4()), "name": "", "position": 0}]
            active_tab_uuid = tabs[0]["uuid"]
        tag_search_settings = CHAT_SETTINGS.group("tag_search")
        for index, tab in enumerate(tabs, start=1):
            tab_messages = self._messages_with_context_windows(
                self.history.messages(tab_uuid=tab["uuid"])
            )
            messages = []
            for message in tab_messages:
                entry = {
                    **message,
                    "reasoning_effort_used": self._reasoning_effort_used(
                        message.get("request_body")
                    ),
                }
                if message.get("role") == "assistant":
                    entry["tag_status"] = message.get("tag_status") or self._tag_status(
                        message, tag_search_settings
                    )
                    translation = self._translation_from_request_body(message)
                    if translation:
                        entry["translation"] = translation
                messages.append(entry)
            chat_tabs.append({
                **tab,
                "label": tab.get("name") or f"Chat {index}",
                "is_active": tab["uuid"] == active_tab_uuid,
                "messages": messages,
                "attachments": self.media.items_from_messages(messages),
            })
        attachment_settings = CHAT_SETTINGS.group("attachments")
        seed_settings = {
            "randomize_seed": CHAT_SETTINGS.switch("randomize_seed")
        }
        history_settings = {
            "send_all_previous": CHAT_SETTINGS.switch("send_all_previous")
        }
        compact_settings = CHAT_SETTINGS.group("compact")
        mineru_settings = CHAT_SETTINGS.group("mineru")
        active_chat_tab = next(
            (tab for tab in chat_tabs if tab["is_active"]),
            chat_tabs[0] if chat_tabs else None,
        )
        active_messages = active_chat_tab["messages"] if active_chat_tab else []
        active_attachments = (
            active_chat_tab["attachments"] if active_chat_tab else []
        )
        chat_skills = list_skills()
        chat_user_skills = list_skills(USER_SKILLS_DIR)
        runtime_config = {
            "CairnmarkMineruSettings": mineru_settings,
            "CairnmarkChatCompactSettings": compact_settings,
            "CairnmarkChatLocalAttachments": active_attachments,
            "CairnmarkChatSkills": chat_skills,
            "CairnmarkChatUserSkills": chat_user_skills,
            "CairnmarkParameterHelpUrl": url_for(
                "static", filename="parameters.json"
            ),
            "CairnmarkMcpToolHelpUrl": url_for(
                "static", filename="mcp-tools.json"
            ),
            "CairnmarkMcpConfigUrl": url_for("chat_mcp_configuration"),
            "CairnmarkMcpImportUrl": url_for("chat_import_opencode_mcp"),
            "CairnmarkMcpServerSaveUrl": url_for("chat_save_mcp_server"),
            "CairnmarkMcpSettingsUrl": url_for("chat_mcp_settings_get"),
            "CairnmarkMcpSettingsSaveUrl": url_for("chat_mcp_settings_save"),
            "CairnmarkMcpGlobalStateUrl": url_for("chat_mcp_global_state"),
            "CairnmarkMcpToolsRefreshUrl": url_for("chat_mcp_tools_refresh"),
            "CairnmarkMcpEndpointTestUrl": url_for("chat_mcp_endpoint_test"),
            "CairnmarkLlamaManagedToolsUrl": url_for(
                "chat_llama_managed_tools"
            ),
            "CairnmarkLlamaManagedMcpStatusUrl": url_for(
                "chat_llama_managed_mcp_status"
            ),
            "CairnmarkToolSetupUrlTemplate": url_for(
                "static", filename="tool-setup-__SERVICE__.json"
            ),
            "CairnmarkChatMessageTokens": [
                {
                    "input_tokens": message.get("input_tokens") or 0,
                    "output_tokens": message.get("output_tokens") or 0,
                    "compacted": bool(message.get("compacted")),
                }
                for message in active_messages
            ],
            "CairnmarkChatTabTokens": {
                tab["uuid"]: [
                    {
                        "input_tokens": message.get("input_tokens") or 0,
                        "output_tokens": message.get("output_tokens") or 0,
                        "compacted": bool(message.get("compacted")),
                    }
                    for message in tab["messages"]
                ]
                for tab in chat_tabs
            },
            "CairnmarkChatTabAttachments": {
                tab["uuid"]: tab["attachments"] for tab in chat_tabs
            },
            "CairnmarkActiveChatTabUuid": (
                active_chat_tab["uuid"] if active_chat_tab else ""
            ),
            "CairnmarkChatAttachmentSettings": {
                **attachment_settings,
                **seed_settings,
                **history_settings,
            },
            "CairnmarkSeedSettings": seed_settings,
            "CairnmarkHistorySettings": history_settings,
        }
        return {
            "chat_settings": settings,
            "chat_attachment_settings": attachment_settings,
            "chat_video_fps_index": VIDEO_FPS_VALUES.index(
                attachment_settings["video_fps"]
            ),
            "chat_seed_settings": seed_settings,
            "chat_history_settings": history_settings,
            "chat_compact_settings": compact_settings,
            "mineru_settings": mineru_settings,
            "chat_tag_search_settings": tag_search_settings,
            "chat_embedding_models": self._embedding_models(),
            "chat_tabs": chat_tabs,
            "chat_active_tab_uuid": active_chat_tab["uuid"] if active_chat_tab else "",
            "chat_messages": active_messages,
            "chat_local_attachments": active_attachments,
            "chat_runtime_config": runtime_config,
            "chat_skills": chat_skills,
            "chat_user_skills": chat_user_skills,
            "active_models": self.service.active_models(),
            "saved_chats": self.history.saved("list", "chat"),
            "saved_system_prompts": self.history.saved("list", "system_prompt"),
        }

    @staticmethod
    def _reasoning_effort_used(request_body):
        """Return the reasoning level only when thinking was sent as enabled."""
        if not request_body:
            return ""
        try:
            body = (
                json.loads(request_body)
                if isinstance(request_body, str)
                else request_body
            )
        except (TypeError, ValueError):
            return ""
        if not isinstance(body, dict):
            return ""
        template_kwargs = body.get("chat_template_kwargs")
        if not isinstance(template_kwargs, dict):
            return ""
        effort = str(body.get("reasoning_effort") or "").strip()
        if template_kwargs.get("enable_thinking") is not True:
            return ""
        return effort if effort and effort.lower() != "none" else ""

    def _model_context_window(self, provider, model):
        """Return the currently saved context limit without fetching props."""
        status_reader = getattr(self.service, "model_params_status", None)
        if not callable(status_reader):
            return 0
        try:
            value = status_reader(provider, model).get("n_ctx")
            return max(0, int(value or 0))
        except (AttributeError, TypeError, ValueError):
            current_app.logger.warning(
                "Could not read saved n_ctx for provider=%s model=%s",
                provider,
                model,
            )
            return 0

    def _record_response_speed(
        self,
        provider,
        model,
        elapsed,
        output_tokens,
    ):
        """Record optional speed metrics without risking a valid response."""
        recorder = getattr(self.service, "record_response_speed", None)
        if not callable(recorder):
            return None
        try:
            return recorder(provider, model, elapsed, output_tokens)
        except Exception:
            current_app.logger.exception(
                "Could not record response speed for provider=%s model=%s",
                provider,
                model,
            )
            return None

    def _model_quality_stats(self, provider, model):
        """Return optional aggregate quality metadata for one model."""
        reader = getattr(self.service, "model_quality_stats", None)
        if not callable(reader):
            return {}
        try:
            return reader(provider, model) or {}
        except Exception:
            current_app.logger.exception(
                "Could not read model quality for provider=%s model=%s",
                provider,
                model,
            )
            return {}

    def _reply_speed_cold_start(self, provider, model):
        """Return True when this reply is the first after a model switch."""
        try:
            messages = self.history.messages(tab_uuid=self._active_tab_uuid())
        except Exception:
            return False
        current = (str(provider or "").strip(), str(model or "").strip())
        for message in reversed(messages):
            if message.get("role") != "assistant" or message.get("compacted"):
                continue
            previous = (
                str(message.get("provider") or "").strip(),
                str(message.get("model_name") or "").strip(),
            )
            return previous != current
        return True

    def _reply_speed_meter(
        self,
        provider,
        model,
        elapsed,
        output_tokens,
        *,
        used_tools=None,
        is_error=False,
    ):
        """Compute per-reply speed meter data without risking a valid response."""
        meter = getattr(self.service, "reply_speed_meter", None)
        if not callable(meter):
            return {}
        try:
            return meter(
                provider,
                model,
                elapsed,
                output_tokens,
                used_tools=used_tools,
                is_error=is_error,
                cold_start=self._reply_speed_cold_start(provider, model),
                subtract_current=False,
            ) or {}
        except Exception:
            current_app.logger.exception(
                "Could not compute reply speed meter for provider=%s model=%s",
                provider,
                model,
            )
            return {}

    @staticmethod
    def _reply_speed_display(message):
        """Attach display-only reply speed meter fields to a message dict."""
        tps = float(message.get("reply_speed_tps") or 0)
        if tps <= 0:
            return message
        basis = str(message.get("reply_speed_basis") or "").strip()
        ratio = float(message.get("reply_speed_ratio") or 0)
        ref_tps = float(message.get("reply_speed_ref_tps") or 0)
        cold_start = bool(message.get("reply_speed_cold_start"))
        if basis in {"model", "median"} and ratio > 0 and ref_tps > 0:
            if ratio >= 2.0:
                tier = "very-fast"
            elif ratio >= 1.3:
                tier = "fast"
            elif ratio >= 0.77:
                tier = "average"
            elif ratio >= 0.5:
                tier = "slow"
            else:
                tier = "very-slow"
            fill = max(0.0, min(1.0, (math.log2(ratio) + 2) / 4)) * 100
            if basis == "model":
                basis_label = f"this model's usual ({ref_tps:.1f} t/s)"
            else:
                basis_label = f"median ({ref_tps:.1f} t/s)"
            tooltip = (
                f"{tps:.2f} t/s, {ratio:.2f}× {basis_label}. "
                f"{int(message.get('output_tokens') or 0)} tokens in "
                f"{float(message.get('response_time') or 0):g} s."
            )
            if cold_start:
                tooltip += " Includes model load."
        else:
            tier = "unavailable"
            fill = 100.0
            tooltip = f"{tps:.2f} t/s"
        message["reply_speed_tier"] = tier
        message["reply_speed_fill"] = round(fill, 2)
        message["reply_speed_tooltip"] = tooltip
        return message

    def _messages_with_context_windows(self, messages):
        """Resolve missing historical n_ctx values from saved model modes."""
        resolved_windows = {}
        resolved_speeds = {}
        resolved_quality = {}
        speed_reader = getattr(self.service, "model_speed", None)
        quality_reader = getattr(self.service, "model_quality_stats", None)
        tag_settings = CHAT_SETTINGS.group("tag_search")
        enriched = []
        for message in messages:
            try:
                current_window = max(
                    0,
                    int(message.get("model_context_window") or 0),
                )
            except (TypeError, ValueError):
                current_window = 0
            provider = str(message.get("provider") or "").strip()
            model = str(message.get("model_name") or "").strip()
            if (
                not current_window
                and message.get("role") == "assistant"
                and provider
                and model
            ):
                key = (provider, model)
                if key not in resolved_windows:
                    resolved_windows[key] = self._model_context_window(
                        provider,
                        model,
                    )
                current_window = resolved_windows[key]
            speed = None
            quality = None
            if (
                message.get("role") == "assistant"
                and provider
                and model
            ):
                key = (provider, model)
                if callable(speed_reader):
                    if key not in resolved_speeds:
                        try:
                            resolved_speeds[key] = speed_reader(provider, model)
                        except Exception:
                            current_app.logger.exception(
                                "Could not read response speed for provider=%s model=%s",
                                provider,
                                model,
                            )
                            resolved_speeds[key] = None
                    speed = resolved_speeds[key]
                if callable(quality_reader):
                    if key not in resolved_quality:
                        try:
                            resolved_quality[key] = quality_reader(provider, model)
                        except Exception:
                            current_app.logger.exception(
                                "Could not read model quality for provider=%s model=%s",
                                provider,
                                model,
                            )
                            resolved_quality[key] = None
                    quality = resolved_quality[key]
            metadata = dict(speed or {})
            if quality:
                metadata.update(quality)
            enriched_message = {
                **message,
                "model_context_window": current_window,
                **metadata,
            }
            enriched_message = self._reply_speed_display(enriched_message)
            public = dict(enriched_message)
            public.pop("tags_embedding", None)
            if public.get("role") == "assistant":
                public["tag_status"] = self._tag_status(enriched_message, tag_settings)
            enriched.append(public)
        return enriched

    def _parse_request(self):
        return self.requests.parse(request.get_json(silent=True) or {})

    def _apply_tab_setup(self, chat_request):
        """Override request with per-tab setup when tab setup is enabled."""
        tab_uuid = self._active_tab_uuid()
        if not tab_uuid:
            return chat_request
        setup_row = self.history.get_tab_setup(tab_uuid)
        if not setup_row.get("exists") or not setup_row.get("enabled"):
            return chat_request
        settings = setup_row.get("settings") or {}
        setup = settings.get("setup") or {}
        if not isinstance(setup, dict):
            setup = {}

        model_spec = str(setup.get("model") or chat_request.model_spec).strip() or chat_request.model_spec
        system_prompt = str(setup.get("systemPrompt") or "")
        saved_prompt_name = str(setup.get("savedPromptName") or "")

        parameters = dict(chat_request.parameters)
        key_map = [
            ("temperature", ("temperature",)),
            ("top_p", ("top_p", "topP")),
            ("top_k", ("top_k", "topK")),
            ("seed", ("seed",)),
            ("min_p", ("min_p", "minP")),
            ("history_limit", ("history_limit", "historyLimit")),
        ]
        for key, sources in key_map:
            val = None
            for src in sources:
                if src in setup and setup.get(src) not in (None, ""):
                    val = setup.get(src)
                    break
            if val is None:
                continue
            try:
                if key in ("top_k", "seed", "history_limit"):
                    parameters[key] = int(val)
                else:
                    parameters[key] = float(val)
            except (TypeError, ValueError):
                continue


        raw = dict(chat_request.raw or {})
        history_all = setup.get("history_all")
        if history_all is None:
            history_all = setup.get("historyAll")
        if history_all is True:
            parameters["history_limit"] = None
            raw["send_all_previous"] = True
        elif history_all is False:
            raw["send_all_previous"] = False

        weighted_history = setup.get("weighted_history")
        if weighted_history is None:
            weighted_history = setup.get("weightedHistory")
        if isinstance(weighted_history, bool):
            raw["weighted_history"] = weighted_history
            raw["_tab_weighted_history_override"] = True

        extra = dict(chat_request.extra_parameters)
        more_params = settings.get("moreParams")
        if isinstance(more_params, dict):
            for k, v in more_params.items():
                if v in (None, ""):
                    continue
                extra[str(k)] = v

        loras = settings.get("loras")
        if isinstance(loras, list):
            extra["_tab_lora_settings"] = {"loras": loras}

        return replace(
            chat_request,
            raw=raw,
            model_spec=model_spec,
            system_prompt=system_prompt,
            saved_prompt_name=saved_prompt_name,
            parameters=parameters,
            extra_parameters=extra,
        )

    def _bind_request_tab(self):
        """Bind the current request to the tab that owns its chat body."""
        data = request.get_json(silent=True) or {}
        tab_uuid = str(
            data.get("tab_uuid") or request.args.get("tab_uuid") or ""
        ).strip()
        if tab_uuid:
            tabs = {tab["uuid"] for tab in self.history.tabs()}
            if tab_uuid not in tabs:
                self.history.create_tab(
                    name=str(data.get("tab_name") or "").strip(),
                    tab_uuid=tab_uuid,
                )
            self.history.active_tab_uuid = tab_uuid
        return tab_uuid

    @staticmethod
    def _apply_selected_skills(user_message, selected_skills, selected_user_skills=None):
        """Prepend selected skill bodies to the user message for model input."""
        prompt = build_skill_prompts(
            app_skill_names=selected_skills,
            user_skill_names=selected_user_skills,
        )
        if not prompt:
            return user_message
        return f"{prompt}\n\n{user_message}"

    @staticmethod
    def _apply_response_style_prompt(user_message, selected_value, prompt_name, placeholder):
        """Append a selected style/language instruction prompt when configured."""
        value = str(selected_value or "").strip()
        if not value or value.lower() == "none":
            return user_message
        prompt_path = PROJECT_ROOT / "System-prompts" / prompt_name
        try:
            template = prompt_path.read_text(encoding="utf-8-sig").strip()
        except OSError:
            return user_message
        if not template:
            return user_message
        instruction = template.replace(placeholder, value).strip()
        if not instruction:
            return user_message
        return f"{user_message}\n\n{instruction}"

    def send(self):
        self._bind_request_tab()
        self.media.ensure_backfilled(self.history)
        translation_mode = False
        translation_source = ""
        translation_target = ""
        try:
            chat_request = self._parse_request()
        except ValueError as error:
            return jsonify({"error": str(error)}), 400
        chat_request = self._apply_tab_setup(chat_request)

        if not chat_request.user_message:
            return jsonify({"error": "Message is required."}), 400
        raw_selected_skills = chat_request.raw.get("selected_skills")
        raw_selected_user_skills = chat_request.raw.get("selected_user_skills")
        used_skills = []
        seen_skills = set()
        for source in (raw_selected_skills, raw_selected_user_skills):
            if not isinstance(source, (list, tuple)):
                continue
            for item in source:
                if not isinstance(item, str):
                    continue
                name = item.strip()
                if not name or name in seen_skills:
                    continue
                seen_skills.add(name)
                used_skills.append(name)
        model_user_message = chat_request.user_message
        model_user_message = self._apply_response_style_prompt(
            model_user_message,
            chat_request.raw.get("response_shape"),
            "response_shape-USER.md",
            "{{shape}}",
        )
        model_user_message = self._apply_response_style_prompt(
            model_user_message,
            chat_request.raw.get("response_tone"),
            "response_tone-USER.md",
            "{{tone}}",
        )
        model_user_message = self._apply_response_style_prompt(
            model_user_message,
            chat_request.raw.get("response_language"),
            "response_language-USER.md",
            "{{language}}",
        )
        model_user_message = self._apply_selected_skills(
            model_user_message,
            raw_selected_skills,
            raw_selected_user_skills,
        )
        if "automatic_tool_scope_selection" in chat_request.raw:
            try:
                self.mcp_settings.set_automatic_scope_selection(
                    chat_request.raw["automatic_tool_scope_selection"]
                )
            except ValueError as error:
                return jsonify({"error": str(error)}), 400
        if "auto_compact" in chat_request.raw:
            auto_compact = chat_request.raw["auto_compact"]
            if not isinstance(auto_compact, bool):
                return jsonify({"error": "auto_compact must be a boolean."}), 400
            CHAT_SETTINGS.switch("auto_compact", auto_compact)
        attachment_settings = CHAT_SETTINGS.group("attachments")
        if "stream_responses" in chat_request.raw:
            stream_responses = chat_request.raw["stream_responses"]
            if not isinstance(stream_responses, bool):
                return jsonify(
                    {"error": "stream_responses must be a boolean."}
                ), 400
            attachment_settings["stream_responses"] = stream_responses
        if "cache_prompt" in chat_request.raw:
            cache_prompt = chat_request.raw["cache_prompt"]
            if not isinstance(cache_prompt, bool):
                return jsonify(
                    {"error": "cache_prompt must be a boolean."}
                ), 400
            attachment_settings["cache_prompt"] = cache_prompt
        weighted_history = chat_request.raw.get(
            "weighted_history",
            attachment_settings["weighted_history"],
        )
        if not isinstance(weighted_history, bool):
            return jsonify(
                {"error": "weighted_history must be a boolean."}
            ), 400
        if (
            "weighted_history" in chat_request.raw
            and not chat_request.raw.get("_tab_weighted_history_override")
        ):
            attachment_settings["weighted_history"] = weighted_history
        requested_threat_detection = chat_request.raw.get("threat_detection")
        if (
            "threat_detection" in chat_request.raw
            and not isinstance(requested_threat_detection, bool)
        ):
            return jsonify(
                {"error": "threat_detection must be a boolean."}
            ), 400
        attachment_settings["video_fps"] = chat_request.video_fps
        CHAT_SETTINGS.group("attachments", attachment_settings)
        chat_request = replace(
            chat_request,
            extra_parameters={
                **chat_request.extra_parameters,
                "cache_prompt": attachment_settings["cache_prompt"],
            },
        )
        try:
            provider, model = self.service.resolve_online_model(chat_request.model_spec)
        except ProviderValidationError as error:
            return jsonify({"error": str(error)}), 400
        except ProviderOfflineError as error:
            return jsonify({"error": str(error)}), 503
        try:
            threat_detection_enabled = self._model_threat_detection(
                provider,
                model,
                requested_threat_detection,
            )
        except sqlite3.Error:
            current_app.logger.exception(
                "Could not save threat detection for %s/%s",
                provider,
                model,
            )
            return jsonify(
                {"error": "Could not save the threat detection setting."}
            ), 500
        model_context_window = self._model_context_window(provider, model)

        save_original_media = bool(chat_request.raw.get("save_original_media"))


        if chat_request.raw.get("parent_user_id"):
            preview_data = {
                "preview_images": [],
                "preview_media": [],
                "has_audio": False,
            }
        else:
            try:
                preview_data = self.previews.save_attachments(
                    chat_request.attachments,
                    save_original_media=save_original_media,
                    video_fps=chat_request.video_fps,
                )
            except AttachmentProcessingError as error:
                return jsonify({"error": str(error)}), 422
        document_preview_media = [
            {
                "type": "document",
                "filename": str(document.get("local_filename") or ""),
                "original_name": str(document.get("filename") or "Document"),
            }
            for document in (chat_request.documents or [])
        ]
        if document_preview_media:
            preview_data.setdefault("preview_media", []).extend(
                document_preview_media
            )
        parent_user_id = chat_request.raw.get("parent_user_id")
        try:
            user_message_id = int(parent_user_id) if parent_user_id else None
        except (TypeError, ValueError):
            user_message_id = None
        created_user_message = user_message_id is None
        if created_user_message:
            user_message_id = self.history.add(
                "user",
                chat_request.user_message,
                **preview_data,
            )
            self.media.add_active(
                self.media.records_from_messages([preview_data]),
                tab_uuid=self._active_tab_uuid(),
            )

        stream_requested = request.args.get("stream") == "1" or "text/event-stream" in (
            request.accept_mimetypes or ""
        )


        history = self.history.request_history(
            self.requests.active_history(self.history.messages()),
            parent_user_id=chat_request.raw.get("parent_user_id"),
            repeated_user_message=model_user_message,
        )
        history_limit = chat_request.parameters.get("history_limit")
        send_all_previous = self.requests.history_switch(chat_request.raw)
        if send_all_previous:
            history_limit = None
        translation_payload = chat_request.raw.get("translation") if isinstance(chat_request.raw, dict) else None
        translation_mode = False
        translation_source = ""
        translation_target = ""
        if isinstance(translation_payload, dict):
            translation_source = str(translation_payload.get("source_lang_code") or "").strip()
            translation_target = str(translation_payload.get("target_lang_code") or "").strip()
            if translation_source and translation_target:
                from models.parameter_storage import MODEL_PARAMETERS
                saved = MODEL_PARAMETERS.value(f"{provider}::{model}")
                langs = saved.get("languages") if isinstance(saved, dict) else None
                if isinstance(langs, dict) and langs:
                    translation_mode = True
        if translation_mode:
            messages = [
                {
                    "role": "user",
                    "content": [
                        {
                            "type": "text",
                            "source_lang_code": translation_source,
                            "target_lang_code": translation_target,
                            "text": model_user_message,
                        }
                    ],
                }
            ]
        else:
            messages = self.requests.messages(
                chat_request.system_prompt,
                history,
                history_limit,
                weighted_history=weighted_history,
            )

        request_parameters = {
            key: chat_request.parameters.get(key)
            for key in (
                "temperature",
                "top_p",
                "top_k",
                "seed",
                "min_p",
            )
        }
        tool_service = self.tools or ChatToolService(
            self.service,
            settings=self.mcp_settings,
            registry=self._mcp_registry(),
            preview_store=self.previews,
        )
        binding_started = time.monotonic()
        try:
            tool_bindings = [] if translation_mode else tool_service.bindings(provider)
        except (OSError, ValueError, json.JSONDecodeError) as error:
            current_app.logger.exception(
                "Could not load enabled MCP tools for provider=%s", provider
            )
            request_body = {"model": model, "messages": messages}
            elapsed = round(time.monotonic() - binding_started, 2)
            payload = self._record_failed_response(
                error,
                elapsed,
                provider,
                model,
                chat_request,
                request_body,
                parent=user_message_id,
                delete_user_message=created_user_message,
                weighted_history_used=weighted_history,
            )
            payload["local_attachments"] = self._active_attachments()
            payload["messages"] = self._public_messages()
            if translation_mode:
                payload["translation"] = {
                    "source_lang_code": translation_source,
                    "target_lang_code": translation_target,
                }
            return jsonify(payload), 502

        allows_tools = getattr(tool_service, "request_allows_tools", None)
        if tool_bindings and callable(allows_tools) and not allows_tools(
            chat_request.raw,
            chat_request.user_message,
        ):
            tool_bindings = []
        effective_system_prompt = chat_request.system_prompt
        prompt_builder = getattr(tool_service, "system_prompt", None)
        if tool_bindings and callable(prompt_builder):
            effective_system_prompt = prompt_builder(
                chat_request.system_prompt,
                tool_bindings,
            )
        scope_bindings = getattr(tool_service, "scope_bindings", None)
        if tool_bindings and callable(scope_bindings):
            tool_bindings = scope_bindings(
                tool_bindings,
                effective_system_prompt,
            )
        if effective_system_prompt != chat_request.system_prompt:
            chat_request = replace(
                chat_request,
                system_prompt=effective_system_prompt,
            )
            messages = self.requests.messages(
                effective_system_prompt,
                history,
                history_limit,
                weighted_history=weighted_history,
            )
            if translation_mode:
                messages = [
                    {
                        "role": "user",
                        "content": [
                            {
                                "type": "text",
                                "source_lang_code": translation_source,
                                "target_lang_code": translation_target,
                                "text": model_user_message,
                            }
                        ],
                    }
                ]

        needs_conversion = any(
            isinstance(item, dict) and item.get("type") in ("video", "audio")
            for item in chat_request.attachments
        )

        if not stream_requested:
            started = time.monotonic()
            request_body = {"model": model, "messages": messages}
            used_tools = []
            transcript = []
            try:
                plan = self.requests.attachment_plan(
                    chat_request.attachments,
                    messages,
                    fps=chat_request.video_fps,
                )
                for message in reversed(messages):
                    if message.get("role") == "user":
                        message["content"] = model_user_message
                        break
                request_body = self.requests.request_body(
                    provider,
                    model,
                    plan,
                    request_parameters,
                    chat_request.extra_parameters,
                    documents=chat_request.documents,
                )
                if tool_bindings:
                    response_text, usage, transcript = (
                        self.requests.complete_with_tools(
                            tool_service,
                            tool_bindings,
                            provider,
                            model,
                            plan,
                            request_parameters,
                            chat_request.extra_parameters,
                            documents=chat_request.documents,
                        )
                    )
                    used_tools = ChatToolService.transcript_metadata(
                        tool_bindings,
                        transcript,
                        request_body,
                    )
                else:
                    response_text, usage = self.requests.complete(
                        provider,
                        model,
                        plan,
                        request_parameters,
                        chat_request.extra_parameters,
                        documents=chat_request.documents,
                    )
            except AttachmentProcessingError as error:
                elapsed = round(time.monotonic() - started, 2)
                payload = self._record_failed_response(
                    error,
                    elapsed,
                    provider,
                    model,
                    chat_request,
                    request_body,
                    parent=user_message_id,
                    delete_user_message=created_user_message,
                    weighted_history_used=weighted_history,
                )
                payload["local_attachments"] = self._active_attachments()
                payload["messages"] = self._public_messages()
                if translation_mode:
                    payload["translation"] = {
                        "source_lang_code": translation_source,
                        "target_lang_code": translation_target,
                    }
                return jsonify(payload), 422
            except Exception as error:
                current_app.logger.exception(
                    "Chat request failed for provider=%s model=%s",
                    provider,
                    model,
                )
                elapsed = round(time.monotonic() - started, 2)
                payload = self._record_failed_response(
                    error,
                    elapsed,
                    provider,
                    model,
                    chat_request,
                    request_body,
                    parent=user_message_id,
                    delete_user_message=created_user_message,
                    weighted_history_used=weighted_history,
                )
                payload["local_attachments"] = self._active_attachments()
                payload["messages"] = self._public_messages()
                if translation_mode:
                    payload["translation"] = {
                        "source_lang_code": translation_source,
                        "target_lang_code": translation_target,
                    }
                return jsonify(payload), 502
            elapsed = round(time.monotonic() - started, 2)
            response_guard = inspect_model_response(
                provider,
                model,
                response_text,
                enabled=threat_detection_enabled,
            )
            if response_guard and response_guard.get("blocked"):
                payload = self._record_failed_response(
                    ValueError(
                        "Malicious response detected. The response was blocked and not saved."
                    ),
                    elapsed,
                    provider,
                    model,
                    chat_request,
                    request_body,
                    parent=user_message_id,
                    delete_user_message=created_user_message,
                    weighted_history_used=weighted_history,
                )
                payload["malicious_response"] = True
                payload["response_guard"] = response_guard
                payload["local_attachments"] = self._active_attachments()
                payload["messages"] = self._public_messages()
                if translation_mode:
                    payload["translation"] = {
                        "source_lang_code": translation_source,
                        "target_lang_code": translation_target,
                    }
                return jsonify(payload), 422
            generated_documents = self._merge_generated_documents(
                self._requested_generated_documents(request.get_json(silent=True) or {}),
                self.media.generated_documents(transcript),
            )
            tool_preview_records = self.media.local_preview_records(response_text)
            tool_preview_images = [
                record["locator"] for record in tool_preview_records
            ]
            reply_meter = self._reply_speed_meter(
                provider,
                model,
                elapsed,
                usage.get("completion_tokens", 0),
                used_tools=used_tools,
                is_error=False,
            )
            speed = self._record_response_speed(
                provider,
                model,
                elapsed,
                usage.get("completion_tokens", 0),
            )
            assistant_id = self.history.add(
                "assistant",
                response_text,
                model_name=model,
                provider=provider,
                response_time=elapsed,
                input_tokens=usage.get("prompt_tokens", 0),
                output_tokens=usage.get("completion_tokens", 0),
                model_context_window=model_context_window,
                system_prompt=chat_request.system_prompt,
                saved_system_prompt_name=chat_request.saved_prompt_name,
                request_body=json.dumps(request_body),
                weighted_history_used=weighted_history,
                parent=user_message_id,
                used_tools=used_tools,
                used_skills=used_skills,
                mtp_used=bool(usage.get("mtp_used")),
                speculative_type=usage.get("speculative_type", ""),
                mtp_draft_tokens=usage.get("mtp_draft_tokens", 0),
                mtp_accepted_tokens=usage.get("mtp_accepted_tokens", 0),
                generated_documents=generated_documents,
                preview_images=tool_preview_images,
                **reply_meter,
            )
            payload = self.requests.result_payload(
                response_text,
                elapsed,
                usage,
                provider,
                model,
                chat_request,
                request_body,
                response_guard=response_guard,
            )
            payload["model_context_window"] = model_context_window
            payload["weighted_history_used"] = weighted_history
            payload["used_tools"] = used_tools
            payload["used_skills"] = used_skills
            payload["generated_documents"] = generated_documents
            payload.update(reply_meter)
            self._reply_speed_display(payload)
            self.media.add_active(
                self.media.generated_records(transcript)
                + self.media.external_records(response_text)
                + tool_preview_records,
                tab_uuid=self._active_tab_uuid(),
            )
            payload["local_attachments"] = self._active_attachments()
            payload["message_id"] = assistant_id
            payload["user_message_id"] = user_message_id
            payload["messages"] = self._public_messages()
            if translation_mode:
                payload["translation"] = {
                    "source_lang_code": translation_source,
                    "target_lang_code": translation_target,
                }
            if speed:
                payload.update(speed)
            payload.update(self._model_quality_stats(provider, model))
            payload["tag_status"] = self._tag_status_for_id(assistant_id)
            return jsonify(payload)

        def generate():
            started = time.monotonic()
            usage = {"prompt_tokens": 0, "completion_tokens": 0}
            response_text = ""
            req_messages = messages
            if translation_mode:
                req_messages = [
                    {
                        "role": "user",
                        "content": [
                            {
                                "type": "text",
                                "source_lang_code": translation_source,
                                "target_lang_code": translation_target,
                                "text": model_user_message,
                            }
                        ],
                    }
                ]
            request_body = {"model": model, "messages": req_messages}
            used_tools = []
            transcript = []
            try:
                if translation_mode:
                    for event in self.service.chat_completion_with_params_stream(
                        provider,
                        model,
                        req_messages,
                        **request_parameters,
                        extra_parameters=chat_request.extra_parameters,
                        attachments=None,
                        documents=None,
                    ):
                        if event.get("type") == "chunk":
                            response_text += event.get("text", "")
                            yield f"data: {json.dumps(event)}\n\n"
                        elif event.get("type") == "done":
                            usage = event.get("usage", usage) or usage
                            event["translation"] = {
                                "source_lang_code": translation_source,
                                "target_lang_code": translation_target,
                            }
                            yield f"data: {json.dumps(event)}\n\n"
                    plan = None
                else:
                    if needs_conversion:
                        status = {
                            "type": "status",
                            "text": "Converting attachment…",
                        }
                        yield f"data: {json.dumps(status)}\n\n"
                    plan = self.requests.attachment_plan(
                        chat_request.attachments,
                        req_messages,
                        fps=chat_request.video_fps,
                    )
                    if needs_conversion:
                        status = {"type": "status", "text": "thinking…"}
                        yield f"data: {json.dumps(status)}\n\n"
                    for message in reversed(messages):
                        if message.get("role") == "user":
                            message["content"] = model_user_message
                            break
                    request_body = self.requests.request_body(
                        provider,
                        model,
                        plan,
                        request_parameters,
                        chat_request.extra_parameters,
                        documents=chat_request.documents,
                    )
                if not translation_mode:
                    if tool_bindings:
                        transcript = []
                        for tool_event in self.requests.iter_complete_with_tools(
                            tool_service,
                            tool_bindings,
                            provider,
                            model,
                            plan,
                            request_parameters,
                            chat_request.extra_parameters,
                            documents=chat_request.documents,
                        ):
                            if tool_event.get("type") == "status":
                                yield f"data: {json.dumps(tool_event)}\n\n"
                                continue
                            response_text = tool_event["response"]
                            usage = tool_event["usage"]
                            transcript = tool_event["transcript"]
                        used_tools = ChatToolService.transcript_metadata(
                            tool_bindings,
                            transcript,
                            request_body,
                        )
                        if response_text:
                            yield f"data: {json.dumps({'type': 'chunk', 'text': response_text})}\n\n"
                        done_payload = {'type': 'done', 'usage': usage}
                        yield f"data: {json.dumps(done_payload)}\n\n"
                    elif plan and plan.split:
                        response_text, usage = self.requests.complete(
                            provider,
                            model,
                            plan,
                            request_parameters,
                            chat_request.extra_parameters,
                            documents=chat_request.documents,
                        )
                    elif plan is not None:
                        for event in self.service.chat_completion_with_params_stream(
                            provider,
                            model,
                            plan.primary_messages,
                            **request_parameters,
                            extra_parameters=chat_request.extra_parameters,
                            attachments=plan.primary_attachments,
                            documents=chat_request.documents,
                        ):
                            if event.get("type") == "chunk":
                                response_text += event.get("text", "")
                                yield f"data: {json.dumps(event)}\n\n"
                            elif event.get("type") == "done":
                                usage = event.get("usage", usage) or usage
                                if translation_mode:
                                    event["translation"] = {
                                        "source_lang_code": translation_source,
                                        "target_lang_code": translation_target,
                                    }
                                yield f"data: {json.dumps(event)}\n\n"
                elapsed = round(time.monotonic() - started, 2)
                generated_documents = self._merge_generated_documents(
                self._requested_generated_documents(request.get_json(silent=True) or {}),
                self.media.generated_documents(transcript),
            )
                tool_preview_records = self.media.local_preview_records(
                    response_text
                )
                tool_preview_images = [
                    record["locator"] for record in tool_preview_records
                ]
                reply_meter = self._reply_speed_meter(
                    provider,
                    model,
                    elapsed,
                    usage.get("completion_tokens", 0),
                    used_tools=used_tools,
                    is_error=False,
                )
                speed = self._record_response_speed(
                    provider,
                    model,
                    elapsed,
                    usage.get("completion_tokens", 0),
                )
                response_guard = inspect_model_response(
                    provider,
                    model,
                    response_text,
                    enabled=threat_detection_enabled,
                )
                if response_guard and response_guard.get("blocked"):
                    payload = self._record_failed_response(
                        ValueError(
                            "Malicious response detected. The response was blocked and not saved."
                        ),
                        elapsed,
                        provider,
                        model,
                        chat_request,
                        request_body,
                        parent=user_message_id,
                        delete_user_message=created_user_message,
                        weighted_history_used=weighted_history,
                    )
                    payload["malicious_response"] = True
                    payload["response_guard"] = response_guard
                    payload["local_attachments"] = self._active_attachments()
                    payload["messages"] = self._public_messages()
                    if translation_mode:
                        payload["translation"] = {
                            "source_lang_code": translation_source,
                            "target_lang_code": translation_target,
                        }
                    yield f"data: {json.dumps(payload)}\n\n"
                    return
                assistant_id = self.history.add(
                    "assistant",
                    response_text,
                    model_name=model,
                    provider=provider,
                    response_time=elapsed,
                    input_tokens=usage.get("prompt_tokens", 0),
                    output_tokens=usage.get("completion_tokens", 0),
                    model_context_window=model_context_window,
                    system_prompt=chat_request.system_prompt,
                    saved_system_prompt_name=chat_request.saved_prompt_name,
                    request_body=json.dumps(request_body),
                    weighted_history_used=weighted_history,
                    parent=user_message_id,
                    used_tools=used_tools,
                    used_skills=used_skills,
                    mtp_used=bool(usage.get("mtp_used")),
                    speculative_type=usage.get("speculative_type", ""),
                    mtp_draft_tokens=usage.get("mtp_draft_tokens", 0),
                    mtp_accepted_tokens=usage.get("mtp_accepted_tokens", 0),
                    generated_documents=generated_documents,
                    preview_images=tool_preview_images,
                    **reply_meter,
                )
                payload = self.requests.result_payload(
                    response_text,
                    elapsed,
                    usage,
                    provider,
                    model,
                    chat_request,
                    request_body,
                    event_type="result",
                    response_guard=response_guard,
                )
                payload["model_context_window"] = model_context_window
                payload["weighted_history_used"] = weighted_history
                payload["used_tools"] = used_tools
                payload["used_skills"] = used_skills
                payload["generated_documents"] = generated_documents
                payload.update(reply_meter)
                self._reply_speed_display(payload)
                self.media.add_active(
                    self.media.generated_records(transcript)
                    + self.media.external_records(response_text)
                    + tool_preview_records,
                    tab_uuid=self._active_tab_uuid(),
                )
                payload["local_attachments"] = self._active_attachments()
                payload["message_id"] = assistant_id
                payload["user_message_id"] = user_message_id
                if speed:
                    payload.update(speed)
                payload.update(self._model_quality_stats(provider, model))
                payload["tag_status"] = self._tag_status_for_id(assistant_id)
                yield f"data: {json.dumps(payload)}\n\n"
            except (ProviderValidationError, ProviderOfflineError) as error:
                current_app.logger.warning(
                    "Chat stream unavailable for provider=%s model=%s: %s",
                    provider,
                    model,
                    error,
                )
                elapsed = round(time.monotonic() - started, 2)
                payload = self._record_failed_response(
                    error,
                    elapsed,
                    provider,
                    model,
                    chat_request,
                    request_body,
                    parent=user_message_id,
                    delete_user_message=created_user_message,
                    weighted_history_used=weighted_history,
                )
                payload["local_attachments"] = self._active_attachments()
                yield f"data: {json.dumps(payload)}\n\n"
            except Exception as error:
                current_app.logger.exception(
                    "Chat stream failed for provider=%s model=%s", provider, model
                )
                elapsed = round(time.monotonic() - started, 2)
                payload = self._record_failed_response(
                    error,
                    elapsed,
                    provider,
                    model,
                    chat_request,
                    request_body,
                    parent=user_message_id,
                    delete_user_message=created_user_message,
                    weighted_history_used=weighted_history,
                )
                payload["local_attachments"] = self._active_attachments()
                yield f"data: {json.dumps(payload)}\n\n"

        return Response(
            stream_with_context(generate()),
            mimetype="text/event-stream",
        )

    def compact(self):
        self._bind_request_tab()
        data = request.get_json(silent=True) or {}
        model_spec = (data.get("model") or "").strip()
        try:
            provider, model = self.service.resolve_online_model(model_spec)
        except ProviderValidationError as error:
            return jsonify({"error": str(error)}), 400
        except ProviderOfflineError as error:
            return jsonify({"error": str(error)}), 503
        model_context_window = self._model_context_window(provider, model)

        settings = CHAT_SETTINGS.form()
        request_parameters = {
            "temperature": settings.get("temperature"),
            "top_p": settings.get("top_p"),
            "top_k": settings.get("top_k"),
            "seed": settings.get("seed"),
            "min_p": settings.get("min_p"),
        }


        try:
            prompt_directory = Path(current_app.config["SYSTEM_PROMPT_DIRECTORY"])
            system_prompt = (
                prompt_directory / "compress_system.md"
            ).read_text(encoding="utf-8")
            user_prompt = (
                prompt_directory / "compress_user.md"
            ).read_text(encoding="utf-8")
        except OSError as error:
            return (
                jsonify({"error": f"Could not read compaction prompts: {error}"}),
                500,
            )


        history = self.requests.active_history(
            [
                message
                for message in self.history.messages()
                if message["role"] in ("user", "assistant")
            ]
        )
        history_limit = None
        send_all_previous = self.requests.history_switch(data)
        if not send_all_previous:
            try:
                history_limit = self.requests.number(
                    data.get("history_limit"), "Prev. messages", int
                )
            except ValueError as error:
                return jsonify({"error": str(error)}), 400
        selected_previous = self.requests.selected_history(
            history,
            None if send_all_previous else history_limit,
        )

        messages = [{"role": "system", "content": system_prompt}]
        messages.extend(
            {"role": message["role"], "content": message["content"]}
            for message in selected_previous
        )
        messages.append({"role": "user", "content": user_prompt})

        stream_requested = request.args.get("stream") == "1" or "text/event-stream" in (
            request.accept_mimetypes or ""
        )

        if not stream_requested:
            started = time.monotonic()
            try:
                response_text, usage = self.service.chat_completion_with_params(
                    provider,
                    model,
                    messages,
                    **request_parameters,
                )
            except Exception as error:
                current_app.logger.exception(
                    "Compact request failed for provider=%s model=%s",
                    provider,
                    model,
                )
                return jsonify({"error": str(error)}), 502
            elapsed = round(time.monotonic() - started, 2)
            request_body = json.dumps({"model": model, "messages": messages})
            response_guard = inspect_model_response(provider, model, response_text)
            if response_guard and response_guard["blocked"]:
                return jsonify(
                    {
                        "error": (
                            "Malicious response detected. The compacted response "
                            "was blocked."
                        ),
                        "malicious_response": True,
                        "response_guard": response_guard,
                    }
                ), 422
            assistant_id = self.history.add(
                "assistant",
                response_text,
                model_name=model,
                provider=provider,
                response_time=elapsed,
                input_tokens=usage.get("prompt_tokens", 0),
                output_tokens=usage.get("completion_tokens", 0),
                model_context_window=model_context_window,
                system_prompt=system_prompt,
                request_body=request_body,
                parent=user_message_id,
                compacted=True,
                mtp_used=bool(usage.get("mtp_used")),
                speculative_type=usage.get("speculative_type", ""),
                mtp_draft_tokens=usage.get("mtp_draft_tokens", 0),
                mtp_accepted_tokens=usage.get("mtp_accepted_tokens", 0),
            )
            payload = {
                "response": response_text,
                "time": elapsed,
                "input_tokens": usage.get("prompt_tokens", 0),
                "output_tokens": usage.get("completion_tokens", 0),
                "mtp_used": bool(usage.get("mtp_used")),
                "speculative_type": usage.get("speculative_type", ""),
                "mtp_draft_tokens": usage.get("mtp_draft_tokens", 0),
                "mtp_accepted_tokens": usage.get("mtp_accepted_tokens", 0),
                "model_context_window": model_context_window,
                "provider": provider,
                "model": model,
                "system_prompt": system_prompt,
                "request_body": request_body,
                "compacted": True,
                "message_id": assistant_id,
            }
            return jsonify(payload)

        def generate():
            started = time.monotonic()
            usage = {"prompt_tokens": 0, "completion_tokens": 0}
            response_text = ""
            try:
                for event in self.service.chat_completion_with_params_stream(
                    provider,
                    model,
                    messages,
                    **request_parameters,
                ):
                    if event.get("type") == "chunk":
                        response_text += event.get("text", "")
                        yield f"data: {json.dumps(event)}\n\n"
                    elif event.get("type") == "done":
                        usage = event.get("usage", usage) or usage
                        yield f"data: {json.dumps(event)}\n\n"
                elapsed = round(time.monotonic() - started, 2)
                request_body = json.dumps({"model": model, "messages": messages})
                response_guard = inspect_model_response(provider, model, response_text)
                if response_guard and response_guard["blocked"]:
                    blocked_payload = {
                        "type": "error",
                        "error": (
                            "Malicious response detected. The compacted response "
                            "was blocked."
                        ),
                        "malicious_response": True,
                        "response_guard": response_guard,
                    }
                    yield f"data: {json.dumps(blocked_payload)}\n\n"
                    return
                assistant_id = self.history.add(
                    "assistant",
                    response_text,
                    model_name=model,
                    provider=provider,
                    response_time=elapsed,
                    input_tokens=usage.get("prompt_tokens", 0),
                    output_tokens=usage.get("completion_tokens", 0),
                    model_context_window=model_context_window,
                    system_prompt=system_prompt,
                    request_body=request_body,
                    parent=user_message_id,
                    compacted=True,
                    mtp_used=bool(usage.get("mtp_used")),
                    speculative_type=usage.get("speculative_type", ""),
                    mtp_draft_tokens=usage.get("mtp_draft_tokens", 0),
                    mtp_accepted_tokens=usage.get("mtp_accepted_tokens", 0),
                )
                payload = {
                    "response": response_text,
                    "time": elapsed,
                    "input_tokens": usage.get("prompt_tokens", 0),
                    "output_tokens": usage.get("completion_tokens", 0),
                    "mtp_used": bool(usage.get("mtp_used")),
                    "speculative_type": usage.get("speculative_type", ""),
                    "mtp_draft_tokens": usage.get("mtp_draft_tokens", 0),
                    "mtp_accepted_tokens": usage.get("mtp_accepted_tokens", 0),
                    "model_context_window": model_context_window,
                    "provider": provider,
                    "model": model,
                    "system_prompt": system_prompt,
                    "request_body": request_body,
                    "compacted": True,
                    "type": "result",
                    "message_id": assistant_id,
                }
                yield f"data: {json.dumps(payload)}\n\n"
            except Exception as error:
                current_app.logger.exception(
                    "Compact stream failed for provider=%s model=%s", provider, model
                )
                yield f"data: {json.dumps({'type': 'error', 'error': str(error)})}\n\n"

        return Response(
            stream_with_context(generate()),
            mimetype="text/event-stream",
        )

    def preview(self, filename):
        directory = self.previews.directory()
        safe_name = Path(filename).name
        if not safe_name or safe_name != filename:
            return ("", 404)
        file_path = directory / safe_name
        if not file_path.is_file():
            return ("", 404)
        as_attachment = request.args.get("download") == "1"
        return send_from_directory(
            directory,
            safe_name,
            as_attachment=as_attachment,
            download_name=safe_name if as_attachment else None,
        )

    def download_generated_document(self, filename):
        """Download one document created by an application tool."""
        directory = Path(current_app.config["GENERATED_DOCUMENT_DIRECTORY"])
        safe_path = Path(filename)
        if safe_path.is_absolute() or ".." in safe_path.parts:
            return ("", 404)
        file_path = directory / safe_path
        if not file_path.is_file():
            return ("", 404)
        as_attachment = request.args.get("preview") != "1"
        return send_from_directory(
            directory,
            safe_path.as_posix(),
            as_attachment=as_attachment,
            download_name=safe_path.name if as_attachment else None,
        )

    def preview_generated_document(self, filename):
        """Create or reuse an independent cached document preview."""
        directory = Path(current_app.config["GENERATED_DOCUMENT_DIRECTORY"])
        safe_path = Path(filename)
        if safe_path.is_absolute() or ".." in safe_path.parts:
            return ("", 404)
        source_path = directory / safe_path
        if not source_path.is_file():
            return ("", 404)
        try:
            preview = self.document_previews.preview(source_path, safe_path)
        except DocumentPreviewError as error:
            return jsonify({"error": str(error)}), 422
        response = send_file(
            preview.path,
            mimetype=preview.mimetype,
            as_attachment=False,
            max_age=0,
        )
        response.headers["Content-Security-Policy"] = (
            "default-src 'none'; style-src 'unsafe-inline'"
        )
        response.headers["X-Content-Type-Options"] = "nosniff"
        return response

    def download_external_image(self):
        """Download a validated public chat image through a same-origin route."""
        try:
            image = self.external_images.download(request.args.get("url", ""))
        except ExternalImageError as error:
            return jsonify({"error": str(error)}), 400
        return send_file(
            io.BytesIO(image.content),
            mimetype=image.content_type,
            as_attachment=request.args.get("preview") != "1",
            download_name=(
                image.filename if request.args.get("preview") != "1" else None
            ),
            max_age=0,
        )

    def inspect_external_image(self):
        """Report whether a validated public URL returns an image MIME type."""
        try:
            document = self.external_images.inspect(request.args.get("url", ""))
        except ExternalImageError as error:
            return jsonify({"error": str(error)}), 400
        response = jsonify(
            {
                "is_image": document.content_type.startswith("image/"),
                "content_type": document.content_type,
                "filename": document.filename,
            }
        )
        response.headers["Cache-Control"] = "no-store"
        return response

    def capture_webpage_preview(self):
        """Generate or return a deterministic preview image for a webpage link."""
        self._bind_request_tab()
        self.media.ensure_backfilled(self.history)
        data = request.get_json(silent=True) or {}
        url = str(data.get("url") or "").strip()
        if not url:
            return jsonify({"error": "A valid webpage URL is required."}), 400

        settings = self.mcp_settings.global_settings()
        if not settings.get("capture_webpage_preview", True):
            return jsonify({"error": "Webpage previews are disabled.", "disabled": True}), 403

        try:
            filename = self.webpages.ensure_preview(
                url,
                timeout_seconds=settings.get("webpage_preview_timeout", 5),
            )
        except ValueError as error:
            return jsonify({"error": str(error)}), 400

        if not filename:
            return jsonify({"error": "Webpage preview could not be generated."}), 503

        record = self.media.preview_record(filename, media_type="image")
        if record:
            self.media.add_active([record], tab_uuid=self._active_tab_uuid())

        return jsonify({
            "filename": filename,
            "url": url_for("chat_preview", filename=filename),
            "download_url": url_for("chat_preview", filename=filename, download=1),
        })

    def capture_html_preview(self):
        """Generate or return a deterministic preview image for an HTML code block."""
        self._bind_request_tab()
        self.media.ensure_backfilled(self.history)
        data = request.get_json(silent=True) or {}
        try:
            message_id = int(data.get("message_id"))
        except (TypeError, ValueError):
            return jsonify({"error": "A valid assistant message ID is required."}), 400
        try:
            block_index = int(data.get("block_index"))
        except (TypeError, ValueError):
            return jsonify({"error": "A valid HTML block index is required."}), 400
        if block_index < 0:
            return jsonify({"error": "A valid HTML block index is required."}), 400

        message = next(
            (
                item
                for item in self.history.messages()
                if item.get("id") == message_id and item.get("role") == "assistant"
            ),
            None,
        )
        if message is None:
            return jsonify({"error": "Assistant message not found."}), 404

        html_blocks = extract_html_code_blocks(message.get("content", ""))
        if block_index >= len(html_blocks):
            return jsonify({"error": "HTML code block not found."}), 404

        filename = self.html_previews.ensure_preview(html_blocks[block_index])
        if not filename:
            return jsonify({"error": "HTML preview could not be generated."}), 503

        record = self.media.preview_record(filename, media_type="image")
        if record:
            self.media.add_active([record], tab_uuid=self._active_tab_uuid())

        return jsonify({
            "filename": filename,
            "url": url_for("chat_preview", filename=filename),
            "download_url": url_for("chat_preview", filename=filename, download=1),
        })

    def save_settings(self):
        """Persist only the model, system prompt, and generation controls.

        Additional model parameters from the chat modal are session-only and
        are intentionally ignored here.
        """
        data = request.get_json(silent=True) or {}
        model_name = data.get("model_name", data.get("model"))
        settings = CHAT_SETTINGS.form()
        if model_name is not None:
            settings["model_name"] = str(model_name).strip()
        if "system_prompt" in data:
            settings["system_prompt"] = data["system_prompt"] or ""
        try:
            for key, (converter, label) in CHAT_PARAMETER_FIELDS.items():
                if key in data:
                    settings[key] = self.requests.number(data[key], label, converter)
        except ValueError as error:
            return jsonify({"error": str(error)}), 400
        CHAT_SETTINGS.form(settings)
        return jsonify({"message": "Settings saved."})

    def save_attachment_settings(self):
        """Persist last-used media attachment switch values."""
        data = request.get_json(silent=True) or {}
        settings = CHAT_SETTINGS.group("attachments")
        for key in (
            "save_original_media",
            "attach_audio",
            "stream_responses",
            "cache_prompt",
            "weighted_history",
        ):
            if key in data:
                if not isinstance(data[key], bool):
                    return jsonify({"error": f"{key} must be a boolean."}), 400
                settings[key] = data[key]
        history_value = self._switch_value(
            data,
            "send_all_previous",
            "send_all_previous_messages",
            "all_previous",
            "all_previous_messages",
            "history_all",
            "all_history",
        )
        if history_value is not None:
            settings["send_all_previous"] = history_value
        if "video_fps" in data:
            try:
                settings["video_fps"] = self.requests.video_fps(data["video_fps"])
            except ValueError as error:
                return jsonify({"error": str(error)}), 400
        seed_value = self._switch_value(
            data,
            "randomize_seed",
            "seed_randomize",
            "randomize",
        )
        if seed_value is not None:
            settings["randomize_seed"] = seed_value
        CHAT_SETTINGS.group("attachments", settings)
        return jsonify({"message": "Attachment settings saved."})





    def tag_search_settings(self):
        """Return or save global tag/search settings."""
        if request.method == "GET":
            settings = CHAT_SETTINGS.group("tag_search")
            return jsonify({
                "settings": settings,
                "embedding_models": self.tag_service and self._embedding_models(),
            })
        data = request.get_json(silent=True) or {}
        settings = CHAT_SETTINGS.group("tag_search")
        for key in (
            "tag_mode", "tag_model", "tag_prompt", "embedding_model",
            "search_target", "search_mode",
        ):
            if key in data:
                settings[key] = str(data.get(key) or "")
        for key in (
            "embedding_enabled", "case_sensitive", "whole_word",
            "include_user_requests", "normalize_embeddings",
        ):
            if key in data:
                settings[key] = bool(data.get(key))
        if "semantic_threshold" in data:
            try:
                settings["semantic_threshold"] = float(data["semantic_threshold"])
            except (TypeError, ValueError):
                return jsonify({"error": "semantic_threshold must be a number."}), 400
        if "semantic_max_results" in data:
            try:
                settings["semantic_max_results"] = int(data["semantic_max_results"])
            except (TypeError, ValueError):
                return jsonify({"error": "semantic_max_results must be an integer."}), 400
        if "tag_generation_params" in data:
            tgp = data.get("tag_generation_params")
            if not isinstance(tgp, dict):
                return jsonify({"error": "tag_generation_params must be an object."}), 400
            settings["tag_generation_params"] = tgp
        saved = CHAT_SETTINGS.group("tag_search", settings)
        return jsonify({"message": "Tag/search settings saved.", "settings": saved})

    def _embedding_models(self):
        try:
            from services.chat_tags import discover_embedding_models
            return discover_embedding_models(current_app)
        except Exception:
            current_app.logger.exception("Could not discover embedding models")
            return []

    def tag_embedding_models(self):
        return jsonify({"models": self._embedding_models()})

    def _tag_status(self, message, settings=None):
        settings = settings or CHAT_SETTINGS.group("tag_search")
        tags = str(message.get("tags") or "").strip()
        embedding = message.get("tags_embedding") or b""
        has_tags = bool(tags)
        has_embedding = bool(embedding)
        if not has_tags:
            state = "no_tags"
        elif has_embedding:
            state = "tags_embedded"
        else:
            state = "embedding_missing"
        return {
            "tags": tags,
            "has_tags": has_tags,
            "has_embedding": has_embedding,
            "embedding_stale": False,
            "state": state,
        }

    def _tag_status_for_id(self, message_id):
        message = self.history.get_message(message_id)
        if not message:
            return {"tags": "", "has_tags": False, "has_embedding": False, "embedding_stale": False, "state": "no_tags"}
        return self._tag_status(message)

    @staticmethod
    def _translation_from_request_body(message):
        raw = message.get("request_body")
        if not raw:
            return None
        try:
            body = json.loads(raw) if isinstance(raw, str) else raw
        except Exception:
            return None
        messages = body.get("messages") if isinstance(body, dict) else None
        if not isinstance(messages, list) or not messages:
            return None
        content = messages[0].get("content") if isinstance(messages[0], dict) else None
        if not isinstance(content, list) or not content:
            return None
        first = content[0] if isinstance(content[0], dict) else None
        if not isinstance(first, dict):
            return None
        source = str(first.get("source_lang_code") or "").strip()
        target = str(first.get("target_lang_code") or "").strip()
        if source and target:
            return {"source_lang_code": source, "target_lang_code": target}
        return None

    def _public_message(self, message, tag_settings=None):
        data = dict(message)
        raw_embedding = data.pop("tags_embedding", None)
        if data.get("role") == "assistant":
            if not raw_embedding and isinstance(message.get("tag_status"), dict):
                data["tag_status"] = message["tag_status"]
            else:
                data["tag_status"] = self._tag_status(message, tag_settings)
            data["tags"] = str(message.get("tags") or "")
            translation = self._translation_from_request_body(message)
            if translation:
                data["translation"] = translation
        return data

    def _public_messages(self, messages=None, tab_uuid=None, tag_settings=None):
        tag_settings = tag_settings or CHAT_SETTINGS.group("tag_search")
        source = messages if messages is not None else self.history.messages(tab_uuid=tab_uuid)
        return [self._public_message(m, tag_settings) for m in source]

    def _maybe_auto_tag(self, message_id):
        settings = CHAT_SETTINGS.group("tag_search")
        if str(settings.get("tag_mode") or "manual").strip().lower() != "auto":
            return
        message = self.history.get_message(message_id)
        if not message or message.get("role") != "assistant":
            return
        if message.get("is_error") or message.get("compacted") or not str(message.get("content") or "").strip():
            return
        app = current_app._get_current_object()
        controller = self

        def run():
            with app.app_context():
                try:
                    controller._generate_tags_for_message(message_id)
                except Exception:
                    app.logger.exception("Auto tag generation failed for message %s", message_id)

        threading.Thread(target=run, daemon=True, name=f"chat-tags-{message_id}").start()

    def _generate_tags_for_message(self, message_id, *, force=False, persist=True):
        message = self.history.get_message(message_id)
        if not message or message.get("role") != "assistant":
            return {"error": "Assistant message not found."}, 404
        if message.get("is_error") or message.get("compacted"):
            return {"error": "Tags can only be generated for completed responses."}, 400
        content = str(message.get("content") or "").strip()
        if not content:
            return {"error": "Response content is empty."}, 400
        settings = CHAT_SETTINGS.group("tag_search")
        tag_model = str(settings.get("tag_model") or "").strip()
        if not tag_model or "::" not in tag_model:
            return {"error": "Select a tag generation model in tag settings."}, 400
        provider, model = tag_model.split("::", 1)
        prompt = str(settings.get("tag_prompt") or "").strip() or "Extract 3-12 concise search keywords from the previous assistant response only. Output keywords only: no hashtags, no numbering, no explanations. Format exactly as: keyword1; keyword2; keyword3; Use lowercase, normalize similar terms, prefer specific reusable keywords, and separate with '; '."
        messages = [
            {"role": "system", "content": prompt},
            {"role": "user", "content": content},
        ]

        saved_params = settings.get("tag_generation_params") or {}
        if not isinstance(saved_params, dict):
            saved_params = {}
        allowed_non_local = {"temperature", "top_p", "top_k", "min_p", "max_tokens"}
        params = dict(saved_params)
        if provider != "llama.cpp":
            params = {k: v for k, v in params.items() if k in allowed_non_local}

        def _pnum(key, default):
            v = params.get(key, default)
            try:
                return default if v is None or isinstance(v, bool) else float(v)
            except (TypeError, ValueError):
                return default

        temperature = _pnum("temperature", 0.2)
        top_p = _pnum("top_p", 1.0)
        top_k = int(_pnum("top_k", 40))
        min_p = _pnum("min_p", 0.05)
        max_tokens_raw = params.get("max_tokens", 256)
        try:
            max_tokens = int(max_tokens_raw) if max_tokens_raw is not None and not isinstance(max_tokens_raw, bool) else 256
        except (TypeError, ValueError):
            max_tokens = 256
        if max_tokens <= 0:
            max_tokens = 256

        extra_parameters = dict(params)
        for k in ("temperature", "top_p", "top_k", "min_p", "max_tokens"):
            extra_parameters.pop(k, None)

        extra_parameters["enable_thinking"] = False
        extra_parameters["cache_prompt"] = True
        extra_parameters["stream"] = False

        try:
            raw, _usage = self.service.chat_completion_with_params(
                provider, model, messages, temperature, top_p, top_k,
                max_tokens=max_tokens, min_p=min_p, extra_parameters=extra_parameters
            )
        except Exception as exc:
            current_app.logger.exception("Tag generation failed for message %s", message_id)
            return {"error": str(exc)}, 500
        response_guard = inspect_model_response(provider, model, raw)
        if response_guard and response_guard["blocked"]:
            return {
                "error": "Malicious response detected. Tag generation was blocked.",
                "malicious_response": True,
                "response_guard": response_guard,
            }, 422
        tags = normalize_tags(raw)
        if not persist:
            return {"tags": tags, "saved": False}, 200
        embedding = b""
        embedding_warning = ""
        if settings.get("embedding_enabled"):
            embedding_model = str(settings.get("embedding_model") or "").strip()
            if embedding_model:
                try:
                    embedding = self.tag_service.embed_text(tags or raw, embedding_model)
                except Exception as exc:
                    current_app.logger.exception("Tag embedding failed for message %s", message_id)
                    embedding_warning = str(exc)
        self.history.set_message_tags(message_id, tags, embedding=embedding)
        updated = self.history.get_message(message_id) or {}
        payload = {"message": self._public_message(updated, settings), "status": self._tag_status(updated, settings), "saved": True}
        if embedding_warning:
            payload["warning"] = f"Tags saved, but embedding failed: {embedding_warning}"
        return payload, 200

    def generate_message_tags(self, message_id):
        self._bind_request_tab()
        data = request.get_json(silent=True) or {}
        persist = data.get("persist", data.get("save", True))
        persist = False if str(persist).lower() in ("false", "0", "no") else bool(persist)
        result, status = self._generate_tags_for_message(message_id, force=True, persist=persist)
        if status != 200:
            return jsonify(result), status
        return jsonify(result)

    def update_message_tags(self, message_id):
        self._bind_request_tab()
        data = request.get_json(silent=True) or {}
        tags = normalize_tags(data.get("tags", ""))
        settings = CHAT_SETTINGS.group("tag_search")
        embedding = None
        embedding_warning = ""
        if settings.get("embedding_enabled"):
            embedding_model = str(settings.get("embedding_model") or "").strip()
            if embedding_model and tags:
                try:
                    embedding = self.tag_service.embed_text(tags, embedding_model)
                except Exception as exc:
                    current_app.logger.exception("Tag embedding failed for message %s", message_id)
                    embedding = b""
                    embedding_warning = str(exc)
            else:
                embedding = b""
        saved = self.history.set_message_tags(message_id, tags, embedding=embedding)
        if not saved:
            return jsonify({"error": "Assistant message not found."}), 404
        message = self.history.get_message(message_id) or {}
        payload = {"message": self._public_message(message, settings), "status": self._tag_status(message, settings)}
        if embedding_warning:
            payload["warning"] = f"Tags saved, but embedding failed: {embedding_warning}"
        return jsonify(payload)

    def reembed_message_tags(self, message_id):
        self._bind_request_tab()
        message = self.history.get_message(message_id)
        if not message or message.get("role") != "assistant":
            return jsonify({"error": "Assistant message not found."}), 404
        tags = str(message.get("tags") or "").strip()
        if not tags:
            return jsonify({"error": "No saved tags to embed. Save tags first."}), 400
        settings = CHAT_SETTINGS.group("tag_search")
        if not settings.get("embedding_enabled"):
            return jsonify({"error": "Enable embedding in Tag and search settings first."}), 400
        embedding_model = str(settings.get("embedding_model") or "").strip()
        if not embedding_model:
            return jsonify({"error": "Select an embedding model in Tag and search settings first."}), 400
        try:
            embedding = self.tag_service.embed_text(tags, embedding_model)
        except Exception as exc:
            current_app.logger.exception("Tag re-embedding failed for message %s", message_id)
            return jsonify({"error": f"Embedding failed: {exc}"}), 500
        saved = self.history.set_message_tags(message_id, tags, embedding=embedding)
        if not saved:
            return jsonify({"error": "Assistant message not found."}), 404
        updated = self.history.get_message(message_id) or {}
        return jsonify({"message": self._public_message(updated, settings), "status": self._tag_status(updated, settings)})

    def delete_message_tags(self, message_id):
        self._bind_request_tab()
        message = self.history.get_message(message_id)
        if not message or message.get("role") != "assistant":
            return jsonify({"error": "Assistant message not found."}), 404
        deleted = self.history.set_message_tags(message_id, "", embedding=b"")
        if not deleted:
            return jsonify({"error": "Assistant message not found."}), 404
        settings = CHAT_SETTINGS.group("tag_search")
        updated = self.history.get_message(message_id) or {}
        return jsonify({"message": self._public_message(updated, settings), "status": self._tag_status(updated, settings)})

    def search_chat(self):
        self._bind_request_tab()
        data = request.get_json(silent=True) or {}
        query = str(data.get("query") or "").strip()
        settings = CHAT_SETTINGS.group("tag_search")
        target = str(data.get("target") or settings.get("search_target") or "both").strip().lower()
        mode = str(data.get("mode") or settings.get("search_mode") or "exact").strip().lower()
        case_sensitive = bool(data.get("case_sensitive", settings.get("case_sensitive")))
        whole_word = bool(data.get("whole_word", settings.get("whole_word")))
        include_user_requests = bool(data.get("include_user_requests", settings.get("include_user_requests")))
        messages = self.history.messages(tab_uuid=self._active_tab_uuid())
        if not query:
            return jsonify({"matches": [], "notice": "", "query": ""})


        raw_terms = re.findall(r'([+-]?)(?:"([^"]+)"|(\S+))', query)
        required = []
        excluded = []
        for op, phrase, word in raw_terms:
            term = phrase or word
            quoted = bool(phrase)
            if not term:
                continue
            entry = {"term": term, "quoted": quoted}
            if op == "-":
                excluded.append(entry)
            else:
                required.append(entry)
        if not required and not excluded:
            required = [{"term": query, "quoted": False}]

        stopwords = _load_search_stopwords() if mode == "exact" else set()

        def _filter_stopwords(entries):
            if not stopwords:
                return [e["term"] for e in entries]
            filtered = []
            for e in entries:
                if e.get("quoted"):
                    filtered.append(e["term"])
                    continue
                if str(e.get("term") or "").lower() in stopwords:
                    continue
                filtered.append(e["term"])
            if filtered:
                return filtered

            return [e["term"] for e in entries]

        exact_required = _filter_stopwords(required)
        exact_excluded = [e["term"] for e in excluded if e.get("quoted") or not stopwords or str(e.get("term") or "").lower() not in stopwords]
        semantic_required = [e["term"] for e in required]
        semantic_excluded = [e["term"] for e in excluded]

        def _matches_text(text, req_terms=None, ex_terms=None):
            hay = str(text or "")
            req_terms = required if req_terms is None else req_terms
            ex_terms = excluded if ex_terms is None else ex_terms

            if req_terms and isinstance(req_terms[0], dict):
                req_terms = [e["term"] for e in req_terms]
            if ex_terms and isinstance(ex_terms[0], dict):
                ex_terms = [e["term"] for e in ex_terms]
            flags = 0 if case_sensitive else re.IGNORECASE

            def has(term):
                if whole_word:
                    return re.search(rf"\b{re.escape(term)}\b", hay, flags) is not None
                return (term in hay) if case_sensitive else (term.lower() in hay.lower())

            if req_terms and not all(has(t) for t in req_terms):
                return False
            if any(has(t) for t in ex_terms):
                return False
            return bool(req_terms or ex_terms)

        matches = []
        notice = ""
        semantic_used = mode == "semantic"
        if semantic_used:
            embedding_model = str(settings.get("embedding_model") or "").strip()
            if not settings.get("embedding_enabled") or not embedding_model:
                semantic_used = False
                notice = "Semantic unavailable: using body word search"
            else:
                try:
                    query_emb = self.tag_service.embed_text(query, embedding_model)
                except Exception:
                    semantic_used = False
                    notice = "Semantic unavailable: using body word search"
                    query_emb = b""
        if not semantic_used and not stopwords:
            stopwords = _load_search_stopwords()
            exact_required = _filter_stopwords(required)
            exact_excluded = [
                e["term"]
                for e in excluded
                if e.get("quoted") or str(e.get("term") or "").lower() not in stopwords
            ]

        if semantic_used:
            threshold = float(settings.get("semantic_threshold") or 0.35)
            max_results = int(settings.get("semantic_max_results") or 20)
            scored = []
            missing = 0
            for m in messages:
                role = m.get("role")
                if role == "assistant":
                    if m.get("compacted") or m.get("is_error"):
                        continue
                    if target in ("tags", "both"):
                        emb = m.get("tags_embedding") or b""
                        if emb:
                            score = self.tag_service.cosine_similarity(query_emb, emb)
                            if score >= threshold:
                                scored.append((score, m.get("id")))
                        else:
                            missing += 1
                            if target in ("body", "both") and _matches_text(m.get("content") or "", semantic_required, semantic_excluded):
                                matches.append(m.get("id"))
                    elif target == "body":
                        if _matches_text(m.get("content") or "", semantic_required, semantic_excluded):
                            matches.append(m.get("id"))
                elif role == "user" and include_user_requests:
                    if _matches_text(m.get("content") or "", semantic_required, semantic_excluded):
                        matches.append(m.get("id"))
            scored.sort(reverse=True)
            for _s, mid in scored[:max_results]:
                if mid not in matches:
                    matches.append(mid)
            if missing and target in ("tags", "both"):
                notice = (notice + "; " if notice else "") + f"Semantic partial: {missing} assistant responses missing/stale embeddings; body word fallback used"
        else:
            for m in messages:
                role = m.get("role")
                if role == "assistant":
                    if m.get("compacted") or m.get("is_error"):
                        continue
                    if target == "none":
                        continue
                    text = str(m.get("content") or "")
                    tags = str(m.get("tags") or "")
                    hay = text if target == "body" else tags if target == "tags" else f"{text}\n{tags}"
                    if _matches_text(hay):
                        matches.append(m.get("id"))
                elif role == "user" and include_user_requests:
                    if _matches_text(m.get("content") or ""):
                        matches.append(m.get("id"))
        return jsonify({"matches": matches, "notice": notice, "query": query})

    def save_compact_settings(self):
        """Validate and persist the automatic compaction threshold."""
        data = request.get_json(silent=True) or {}
        threshold = data.get("threshold", DEFAULT_AUTO_COMPACT_THRESHOLD)
        if (
            isinstance(threshold, bool)
            or not isinstance(threshold, int)
            or not AUTO_COMPACT_THRESHOLD_MIN
            <= threshold
            <= AUTO_COMPACT_THRESHOLD_MAX
        ):
            return jsonify({
                "error": "Auto compact threshold must be an integer from 5 to 100."
            }), 400
        return jsonify(CHAT_SETTINGS.group("compact", {"threshold": threshold}))

    @staticmethod
    def _switch_value(data, *names):
        """Read a boolean from compatible switch payload names."""
        if not isinstance(data, dict):
            return None
        for key in (*names, "value", "enabled", "state", "checked"):
            if key in data:
                value = data[key]
                if isinstance(value, bool):
                    return value
                if isinstance(value, (int, float)):
                    return bool(value)
                if isinstance(value, str):
                    return value.strip().lower() in {"true", "1", "yes", "on"}
        return None

    def save_switch_setting(self, name, aliases=()):
        """Persist one compatible boolean chat-switch payload."""
        data = request.get_json(silent=True) or {}
        value = self._switch_value(data, name, *aliases)
        if value is None:
            return jsonify({"error": f"{name} must be a boolean."}), 400
        CHAT_SETTINGS.group("attachments", {name: value})
        return jsonify({"message": "Settings saved."})

    save_seed_settings = partialmethod(
        save_switch_setting,
        "randomize_seed",
        ("seed_randomize", "randomize"),
    )
    save_history_settings = partialmethod(
        save_switch_setting,
        "send_all_previous",
        (
            "send_all_previous_messages",
            "all_previous",
            "all_previous_messages",
            "history_all",
            "all_history",
        ),
    )

    def create_tab(self):
        """Create a persistent tab record and return its UUID."""
        data = request.get_json(silent=True) or {}
        name = str(data.get("name") or "").strip()
        tab_uuid = str(data.get("tab_uuid") or "").strip() or None
        tab = self.history.create_tab(name=name, tab_uuid=tab_uuid)
        return jsonify({"tab": tab}), 201

    def branch_tab(self):
        """Copy selected messages from one tab into a new tab."""
        data = request.get_json(silent=True) or {}
        source_tab_uuid = str(data.get("source_tab_uuid") or "").strip()
        name = str(data.get("name") or "").strip()
        keep_message_ids = data.get("keep_message_ids") or []
        if not source_tab_uuid:
            return jsonify({"error": "source_tab_uuid is required."}), 400
        if not isinstance(keep_message_ids, list):
            return jsonify({"error": "keep_message_ids must be a list."}), 400
        tab = self.history.create_tab(name=name)
        try:
            messages = self.history.branch_tab(
                source_tab_uuid, tab["uuid"], keep_message_ids
            )
        except Exception:
            current_app.logger.exception("Could not branch chat tab")
            return jsonify({"error": "Chat branch failed."}), 500
        self.media.replace_active_from_messages(
            messages, tab_uuid=tab["uuid"]
        )
        return jsonify({
            "message": "Tab branched.",
            "tab": tab,
            "messages": self._messages_with_context_windows(messages),
            "attachments": self.media.list("active", tab_uuid=tab["uuid"]),
        }), 201

    def activate_tab(self):
        """Persist the tab UUID selected in the browser."""
        tab_uuid = self._bind_request_tab()
        if not tab_uuid:
            return jsonify({"error": "tab_uuid is required."}), 400
        self.history.set_active_tab(tab_uuid)
        return jsonify({"message": "Tab activated.", "tab_uuid": tab_uuid})

    def delete_tab(self):
        """Delete a tab and every message that belongs to its UUID."""
        data = request.get_json(silent=True) or {}
        tab_uuid = str(data.get("tab_uuid") or "").strip()
        if not tab_uuid:
            return jsonify({"error": "tab_uuid is required."}), 400
        self.history.delete_tab(tab_uuid)
        self.media.delete_scope("active", tab_uuid=tab_uuid)
        return jsonify({"message": "Tab deleted.", "tab_uuid": tab_uuid})

    def rename_tab(self):
        """Persist a user-edited tab name."""
        data = request.get_json(silent=True) or {}
        tab_uuid = str(data.get("tab_uuid") or "").strip()
        name = str(data.get("name") or "").strip()
        if not tab_uuid:
            return jsonify({"error": "tab_uuid is required."}), 400
        self.history.rename_tab(tab_uuid, name)
        return jsonify({"message": "Tab renamed.", "tab_uuid": tab_uuid, "name": name})

    def tab_counts(self):
        """Return request/response counts for a chat tab from the local database."""
        tab_uuid = str(request.args.get("tab_uuid") or "").strip()
        if not tab_uuid:
            return jsonify({"error": "tab_uuid is required."}), 400
        counts = self.history.count_messages(tab_uuid)
        return jsonify({"tab_uuid": tab_uuid, **counts})

    def get_tab_setup(self):
        """Return saved per-tab setup settings."""
        tab_uuid = str(request.args.get("tab_uuid") or "").strip()
        if not tab_uuid:
            return jsonify({"error": "tab_uuid is required."}), 400
        setup = self.history.get_tab_setup(tab_uuid)
        if not setup.get("exists"):
            return jsonify({"tab_uuid": tab_uuid, "enabled": False, "settings": {}})
        return jsonify({"tab_uuid": tab_uuid, "enabled": setup["enabled"], "settings": setup["settings"]})

    def save_tab_setup(self):
        """Save per-tab setup settings (used only when enabled)."""
        data = request.get_json(silent=True) or {}
        tab_uuid = str(data.get("tab_uuid") or "").strip()
        if not tab_uuid:
            return jsonify({"error": "tab_uuid is required."}), 400
        enabled = bool(data.get("enabled"))
        settings = data.get("settings")
        if not isinstance(settings, dict):
            settings = {}
        self.history.save_tab_setup(tab_uuid, enabled, settings)
        return jsonify({"message": "Tab setup saved.", "tab_uuid": tab_uuid, "enabled": enabled})

    def clear(self):
        self._bind_request_tab()
        self.media.ensure_backfilled(self.history)
        tab_uuid = self.history.active_tab_uuid or self._active_tab_uuid() or None
        self.history.messages([], tab_uuid=tab_uuid)
        self.media.delete_scope("active", tab_uuid=tab_uuid)
        return jsonify({"message": "Chat cleared."})

    def export_chat(self):
        """Export the complete active chat or one selected saved chat."""
        self._bind_request_tab()
        data = request.get_json(silent=True) or {}
        name = str(data.get("name") or "").strip()
        tab_setup = {}
        if name:
            record = self.history.saved_chat_record(name)
            if record is None or record.get("messages") is None:
                return jsonify({"error": "Saved chat not found."}), 404
            messages = record["messages"]
            tab_setup = record.get("tab_setup") or {}
        else:
            messages = self.history.messages()
            active_tab = self.history.active_tab_uuid or self._active_tab_uuid() or ""
            if active_tab:
                tab_setup = self.history.get_tab_setup(active_tab)
        if not messages:
            return jsonify({"error": "No chat to export."}), 400
        try:
            filename = self.exports.export(
                messages,
                saved_chat_name=name or None,
                tab_setup=tab_setup,
            )
        except OSError:
            current_app.logger.exception("Could not export chat")
            return jsonify({"error": "Chat export failed."}), 500
        return jsonify({"message": "Chat exported.", "filename": filename})

    def export_table(self):
        """Export a markdown table as PDF, Word/RTF, Excel XLS, or Markdown."""
        data = request.get_json(silent=True) or {}
        try:
            filename, mime_type, content = self.table_exports.render(
                data.get("format"),
                data.get("headers"),
                data.get("rows"),
                data.get("aligns"),
                data.get("style"),
            )
        except ValueError as error:
            return jsonify({"error": str(error)}), 400
        except TableExportError as error:
            return jsonify({"error": str(error)}), 500
        return send_file(
            io.BytesIO(content),
            mimetype=mime_type,
            as_attachment=True,
            download_name=filename,
        )

    def export_response(self):
        """Export one assistant response as TXT, Markdown, PDF, or RTF."""
        data = request.get_json(silent=True) or {}
        try:
            filename, mime_type, content = RESPONSE_EXPORTS.render(
                data.get("format"),
                data.get("content"),
            )
        except ValueError as error:
            return jsonify({"error": str(error)}), 400
        except ResponseExportError as error:
            return jsonify({"error": str(error)}), 500
        return send_file(
            io.BytesIO(content),
            mimetype=mime_type,
            as_attachment=True,
            download_name=filename,
        )

    def import_chat(self):
        """Validate and restore one exported chat as the active conversation."""
        self._bind_request_tab()
        data = request.get_json(silent=True) or {}
        try:
            payload = self.exports.import_payload(data.get("document"))
        except ValueError as error:
            return jsonify({"error": str(error)}), 400
        messages = payload["messages"]
        tab_setup = payload.get("tab_setup") or {}

        self.media.ensure_backfilled(self.history)
        messages, _changed = self.media.enrich_generated_documents(messages)
        try:
            self.history.messages(messages)
        except Exception:
            current_app.logger.exception("Could not import chat")
            return jsonify({"error": "Chat import failed."}), 500

        active_tab = self.history.active_tab_uuid or self._active_tab_uuid() or ""
        if active_tab and isinstance(tab_setup, dict) and tab_setup:
            enabled = bool(tab_setup.get("enabled"))
            settings = tab_setup.get("settings")
            if not isinstance(settings, dict):
                settings = {}
            if settings or "enabled" in tab_setup:
                self.history.save_tab_setup(active_tab, enabled, settings)

        restored = self.history.messages()
        self.media.replace_active_from_messages(
            restored, tab_uuid=self._active_tab_uuid()
        )
        restored_setup = self.history.get_tab_setup(active_tab) if active_tab else {"enabled": False, "settings": {}, "exists": False}
        return jsonify({
            "message": "Chat imported.",
            "messages": self._messages_with_context_windows(restored),
            "attachments": self._active_attachments(),
            "tab_setup": restored_setup,
        })

    def _mineru_check(
        self,
        endpoint,
        api_key=None,
        timeout=DEFAULT_MINERU_TIMEOUT,
    ):
        return self.document_processing.is_available(
            endpoint,
            api_key or "",
            timeout,
        )

    def mineru_available(self):
        """Report whether the local MinerU document service is reachable."""
        settings = CHAT_SETTINGS.group("mineru")
        endpoint = settings.get("endpoint", "http://127.0.0.1:8100")
        api_key = settings.get("api_key", "")
        timeout = settings.get("timeout", DEFAULT_MINERU_TIMEOUT)
        return jsonify(
            {"available": bool(self._mineru_check(endpoint, api_key, timeout))}
        )

    def mineru_settings_get(self):
        """Return the saved MinerU endpoint settings."""
        return jsonify(CHAT_SETTINGS.group("mineru"))

    def mcp_status(self):
        """Return the live status of one registered local MCP service."""
        name = request.args.get("name", "").strip()
        endpoint = request.args.get("endpoint", "").strip()
        timeout_ms = request.args.get("timeout_ms")
        if not name:
            return jsonify({"error": "MCP service name is required."}), 400
        saved_record = next(
            (
                record
                for record in self.mcp_settings.all()
                if record["source"] == "external" and record["service"] == name
            ),
            None,
        )
        saved_settings = saved_record["settings"] if saved_record else {}
        try:
            registry = self._mcp_registry()
            return jsonify(
                registry.check(
                    name,
                    endpoint or saved_settings.get("endpoint"),
                    timeout_ms or saved_settings.get("timeout_ms"),
                    saved_settings.get("user", ""),
                    saved_settings.get("password", ""),
                    settings=saved_settings,
                )
            )
        except (OSError, json.JSONDecodeError):
            current_app.logger.exception("Could not read MCP configuration")
            return jsonify({"error": "Could not read MCP configuration."}), 500
        except ValueError as error:
            return jsonify({"error": str(error)}), 400

    def mcp_endpoint_test(self):
        """Test an endpoint declared by a service-specific setup schema."""
        payload = request.get_json(silent=True) or {}
        source = str(payload.get("source") or "").strip()
        name = str(payload.get("service") or "").strip()
        access_key = str(payload.get("access_key") or "").strip()
        submitted = payload.get("settings", {})
        if source not in {"external", "llama_service"}:
            return jsonify({"error": "A valid MCP source is required."}), 400
        if not MCP_NAME_PATTERN.fullmatch(name):
            return jsonify({"error": "A valid MCP service name is required."}), 400
        if not isinstance(submitted, dict):
            return jsonify({"error": "MCP settings must be an object."}), 400

        definitions, test_definition = self._mcp_endpoint_test_setup(
            name,
            allow_default=source != "llama_service",
        )
        if source == "llama_service" and definitions is None:
            return jsonify({"name": name, "online": True, "status_code": None})
        if definitions is None:
            return jsonify({"error": "Endpoint test setup is unavailable."}), 400
        if (
            test_definition is None
            or test_definition.get("access_key") != access_key
            or not isinstance(definitions.get(access_key), dict)
        ):
            return jsonify({"error": "Endpoint test setup is invalid."}), 400

        saved = next(
            (
                record["settings"]
                for record in self.mcp_settings.all()
                if record["source"] == source and record["service"] == name
            ),
            {},
        )
        settings = dict(saved)
        secret_fields = self._mcp_secret_fields(name) | {"password"}
        settings.update(
            {
                key: value
                for key, value in submitted.items()
                if key not in secret_fields or value not in (None, "")
            }
        )
        endpoint_definition = definitions[access_key]
        endpoint = settings.get(access_key)
        if endpoint in (None, ""):
            endpoint = endpoint_definition.get("default", "")
        try:
            result = self._mcp_registry().test_endpoint(
                name,
                endpoint,
                settings.get("timeout_ms"),
                settings.get("user", ""),
                settings.get("password", ""),
                managed=source == "llama_service",
            )
            return jsonify(result)
        except (OSError, json.JSONDecodeError):
            current_app.logger.exception("Could not test MCP endpoint")
            return jsonify({"error": "Could not test MCP endpoint."}), 500
        except ValueError as error:
            return jsonify({"error": str(error)}), 400

    @staticmethod
    def _mcp_setup_definitions(name, *, allow_default=True):
        setup_names = (
            (name,)
            if name == "default" or not allow_default
            else (name, "default")
        )
        for setup_name in setup_names:
            setup_name = str(setup_name).strip().lower()
            setup_path = (
                Path(current_app.static_folder)
                / f"tool-setup-{setup_name}.json"
            )
            try:
                with setup_path.open("r", encoding="utf-8-sig") as setup_file:
                    definitions = json.load(setup_file)
            except (OSError, json.JSONDecodeError):
                continue
            if isinstance(definitions, dict):
                return definitions
        return None

    @classmethod
    def _mcp_secret_fields(cls, name):
        """Return fields whose service schema declares password input."""
        definitions = cls._mcp_setup_definitions(name) or {}
        return {
            key
            for key, definition in definitions.items()
            if isinstance(definition, dict)
            and str(definition.get("type") or "").lower() == "password"
        }

    @classmethod
    def _mcp_runtime_settings(cls, name, settings):
        """Apply schema-declared runtime mappings to saved setup values."""
        definitions = cls._mcp_setup_definitions(name) or {}
        return apply_mcp_schema_runtime_settings(settings, definitions)

    @classmethod
    def _mcp_endpoint_test_setup(cls, name, *, allow_default=True):
        definitions = cls._mcp_setup_definitions(
            name,
            allow_default=allow_default,
        )
        if definitions is None:
            return None, None
        test_definition = definitions.get("test")
        if (
            not isinstance(test_definition, dict)
            or str(test_definition.get("type") or "").lower() != "button"
        ):
            test_definition = None
        return definitions, test_definition

    def languagetool_settings(self):
        """Get or save LanguageTool request settings."""
        defaults = {
            "endpoint_url": "http://127.0.0.1:8081/v2",
            "username": "",
            "access_token": "",
            "mother_tongue": "",
            "preferred_variants": "",
            "enabled_rules": "",
            "disabled_rules": "",
            "enabled_categories": "",
            "disabled_categories": "TYPOS",
            "enabled_only": "",
            "dicts": "",
            "level": "default",
        }
        if request.method == "GET":
            return jsonify(CHAT_SETTINGS.group("languagetool"))

        data = request.get_json(silent=True) or {}
        updates = {}
        for key in defaults:
            value = data.get(key, defaults[key])
            if key == "endpoint_url":
                value = str(value or "").strip().rstrip("/") or defaults["endpoint_url"]
            elif key == "level":
                value = "picky" if str(value).strip().lower() == "picky" else "default"
            elif key == "enabled_only":
                normalized = str(value).strip().lower()
                value = normalized if normalized in {"", "true", "false"} else ""
            else:
                value = str(value or "").strip()
            updates[key] = value
        saved = CHAT_SETTINGS.group("languagetool", updates)
        return jsonify(saved)

    def languagetool_languages(self):
        """Return LanguageTool languages when the configured API is online."""
        lt_settings = CHAT_SETTINGS.group("languagetool")
        endpoint = str(
            lt_settings.get("endpoint_url") or "http://127.0.0.1:8081/v2"
        ).strip().rstrip("/")
        parsed = urllib.parse.urlsplit(endpoint)
        if parsed.scheme not in {"http", "https"} or not parsed.netloc:
            return jsonify({"online": False, "languages": []})
        params = {}
        username = str(lt_settings.get("username") or "").strip()
        access_token = str(lt_settings.get("access_token") or "").strip()
        if username:
            params["username"] = username
        if access_token:
            params["apiKey"] = access_token
        url = f"{endpoint}/languages"
        if params:
            url = f"{url}?{urllib.parse.urlencode(params)}"
        request_obj = urllib.request.Request(url, headers={"Accept": "application/json"})
        try:
            with urllib.request.urlopen(request_obj, timeout=3) as response:
                payload = json.loads(response.read().decode("utf-8"))
        except (OSError, TimeoutError, urllib.error.URLError, ValueError, json.JSONDecodeError):
            return jsonify({"online": False, "languages": []})
        languages = []
        if isinstance(payload, list):
            for item in payload:
                if not isinstance(item, dict):
                    continue
                code = str(item.get("longCode") or item.get("code") or "").strip()
                name = str(item.get("name") or code).strip()
                if code:
                    languages.append({"code": code, "name": name})
        return jsonify({"online": True, "languages": languages})

    def llama_managed_tools(self):
        """Return live MCP discovery state from the configured llama.cpp server."""
        return jsonify(self.service.llama_managed_tools())

    def llama_managed_mcp_status(self):
        """Return the API status required by one llama.cpp-managed service."""
        name = request.args.get("name", "").strip()
        endpoint = request.args.get("endpoint", "").strip()
        timeout_ms = request.args.get("timeout_ms", 3000)
        if not name:
            return jsonify({"error": "MCP service name is required."}), 400
        try:
            result = self._mcp_registry().check_managed_service(
                name,
                endpoint,
                timeout_ms,
            )
            return jsonify(result)
        except ValueError as error:
            return jsonify({"error": str(error)}), 400

    @staticmethod
    def _mcp_registry():
        return McpServiceRegistry(
            config_path=current_app.config["MCP_CONFIG_PATH"],
            opencode_path=current_app.config["OPENCODE_CONFIG_PATH"],
        )

    def mcp_configuration(self):
        """Return private MCP configuration and first-run discovery state."""
        try:
            return jsonify(self._mcp_registry().client_configuration())
        except (OSError, json.JSONDecodeError, ValueError):
            current_app.logger.exception("Could not read MCP configuration")
            return jsonify({"error": "Could not read MCP configuration."}), 500

    def import_opencode_mcp(self):
        """Import usable OpenCode MCP declarations after explicit approval."""
        try:
            servers = self._mcp_registry().import_opencode()
            return jsonify({"saved": True, "mcpServers": servers})
        except (OSError, json.JSONDecodeError):
            current_app.logger.exception("Could not import OpenCode MCP configuration")
            return jsonify({"error": "Could not import OpenCode MCP configuration."}), 500
        except ValueError as error:
            return jsonify({"error": str(error)}), 400

    def save_mcp_server(self):
        """Create or update one private local MCP server declaration."""
        data = request.get_json(silent=True) or {}
        settings = data.get("settings", {})
        if not isinstance(settings, dict):
            return jsonify({"error": "MCP settings must be an object."}), 400
        try:
            service_name = str(data.get("name") or "").strip()
            settings = self._mcp_runtime_settings(service_name, settings)
            registry = self._mcp_registry()
            availability = registry.probe_local_server(
                service_name,
                data.get("command"),
                data.get("args"),
                data.get("timeout_ms"),
                settings.get("endpoint"),
                settings.get("user", ""),
                settings.get("password", ""),
                settings=settings,
            )
            if not availability.get("online"):
                return jsonify(
                    {"error": "MCP service is not accessible."}
                ), 400
            declaration = registry.save_local_server(
                service_name,
                data.get("command"),
                data.get("args"),
                data.get("timeout_ms"),
            )
            existing = next(
                (
                    record
                    for record in self.mcp_settings.all()
                    if record["source"] == "external"
                    and record["service"] == service_name
                    and not record["tool"]
                ),
                None,
            )
            saved_settings = dict(existing["settings"]) if existing else {}
            secret_fields = self._mcp_secret_fields(service_name) | {"password"}
            for field_name, value in settings.items():
                if (
                    field_name in secret_fields
                    and value in (None, "")
                    and saved_settings.get(field_name)
                ):
                    continue
                saved_settings[field_name] = value
            self.mcp_settings.upsert(
                [
                    {
                        "source": "external",
                        "service": service_name,
                        "tool": "",
                        "enabled": existing["enabled"] if existing else False,
                        "settings": saved_settings,
                        "secret_fields": sorted(secret_fields),
                    }
                ]
            )
            return jsonify(
                {
                    "saved": True,
                    "server": declaration,
                    "availability": availability,
                }
            )
        except OSError:
            current_app.logger.exception("Could not save MCP configuration")
            return jsonify({"error": "Could not save MCP configuration."}), 500
        except (json.JSONDecodeError, ValueError) as error:
            return jsonify({"error": str(error)}), 400

    def mcp_settings_get(self):
        """Return saved MCP preferences keyed per service and tool."""
        records = self.mcp_settings.all()
        for record in records:
            settings = dict(record["settings"])
            secret_fields = self._mcp_secret_fields(record["service"]) | {
                "password"
            }
            saved_secret_fields = sorted(
                field_name
                for field_name in secret_fields
                if settings.pop(field_name, "")
            )
            record["settings"] = settings
            if saved_secret_fields:
                record["secret_fields_saved"] = saved_secret_fields
            if "password" in saved_secret_fields:
                record["password_saved"] = True
        return jsonify(
            {
                "records": records,
                "custom_tools": self.mcp_settings.cached_tools(),
            }
        )

    def _enabled_mcp_service_availability(self):
        """Return dependency availability for enabled main MCP services."""
        provider_names = {
            "external": "custom",
            "llama_service": "llama",
        }
        registry = self._mcp_registry()
        dependency_check = getattr(registry, "dependency_online", None)
        dependency_managed = getattr(registry, "dependency_managed", None)
        availability = {}
        for record in self.mcp_settings.all():
            source = record["source"]
            if (
                source not in provider_names
                or record["tool"]
                or not record["enabled"]
            ):
                continue
            qualified_name = (
                f"{provider_names[source]}::{record['service']}"
            )
            try:
                managed = (
                    dependency_managed(record["settings"])
                    if callable(dependency_managed)
                    else bool(
                        str(
                            record["settings"].get(
                                "dependency_start_command",
                                "",
                            )
                        ).strip()
                    )
                )
                result = True if managed else (
                    dependency_check(record["service"], record["settings"])
                    if callable(dependency_check)
                    else True
                )
                availability[qualified_name] = bool(
                    result.get("online")
                    if isinstance(result, dict)
                    else result
                )
            except (OSError, ValueError, json.JSONDecodeError):
                availability[qualified_name] = False
        return availability

    def _managed_mcp_services(self):
        """Return enabled services whose API can be started on demand."""
        provider_names = {
            "external": "custom",
            "llama_service": "llama",
        }
        return [
            f"{provider_names[record['source']]}::{record['service']}"
            for record in self.mcp_settings.all()
            if (
                record["source"] in provider_names
                and not record["tool"]
                and record["enabled"]
                and str(
                    record["settings"].get("dependency_start_command", "")
                ).strip()
            )
        ]

    def mcp_global_state(self):
        """Read or save global tool behavior with dependency health."""
        if request.method == "POST":
            payload = request.get_json(silent=True) or {}
            enabled = payload.get("enabled")
            if not isinstance(enabled, bool):
                return jsonify({"error": "Tool state must be a boolean."}), 400
            try:
                settings = self.mcp_settings.set_global_settings(
                    payload.get("settings", self.mcp_settings.global_settings())
                )
            except ValueError as error:
                return jsonify({"error": str(error)}), 400
            self.mcp_settings.set_tools_enabled(enabled)
        else:
            settings = self.mcp_settings.global_settings()
        return jsonify(
            {
                "enabled": self.mcp_settings.tools_enabled(),
                "enabled_services": self.mcp_settings.enabled_services(),
                "enabled_subservices": self.mcp_settings.enabled_subservices(),
                "service_availability": (
                    self._enabled_mcp_service_availability()
                ),
                "managed_services": self._managed_mcp_services(),
                "automatic_tool_scope_selection": (
                    self.mcp_settings.automatic_scope_selection()
                ),
                "settings": settings,
            }
        )

    def mcp_tools_refresh(self):
        """Refresh cached tool definitions for accessible Custom MCP services."""
        registry = self._mcp_registry()
        saved_settings = {
            record["service"]: record["settings"]
            for record in self.mcp_settings.all()
            if record["source"] == "external"
        }
        refreshed = []
        skipped = []
        try:
            service_names = sorted(registry.services())
        except (OSError, ValueError, json.JSONDecodeError):
            current_app.logger.exception("Could not read MCP configuration")
            return jsonify({"error": "Could not read MCP configuration."}), 500

        for name in service_names:
            settings = saved_settings.get(name, {})
            try:
                result = registry.discover_tools(
                    name,
                    settings.get("endpoint"),
                    settings.get("timeout_ms"),
                    settings.get("user", ""),
                    settings.get("password", ""),
                    settings=settings,
                )
            except (OSError, ValueError, json.JSONDecodeError):
                current_app.logger.exception(
                    "Could not refresh MCP tools for service=%s",
                    name,
                )
                result = {"online": False, "tools": []}
            if result.get("online"):
                count = self.mcp_settings.replace_cached_tools(
                    name,
                    result.get("tools", []),
                )
                refreshed.append({"service": name, "tools": count})
            else:
                skipped.append(name)

        return jsonify(
            {
                "refreshed": refreshed,
                "skipped": skipped,
                "custom_tools": self.mcp_settings.cached_tools(),
            }
        )

    @staticmethod
    def _managed_tool_identity(tool):
        definition = tool.get("definition") if isinstance(tool, dict) else None
        function = definition.get("function") if isinstance(definition, dict) else None
        tool_name = str(
            (tool.get("tool") if isinstance(tool, dict) else None)
            or (function.get("name") if isinstance(function, dict) else None)
            or ""
        ).strip()
        explicit_service = next(
            (
                value.strip()
                for value in (
                    tool.get("mcp_server") if isinstance(tool, dict) else None,
                    tool.get("mcp_service") if isinstance(tool, dict) else None,
                    tool.get("server") if isinstance(tool, dict) else None,
                    tool.get("service") if isinstance(tool, dict) else None,
                )
                if isinstance(value, str) and value.strip()
            ),
            "",
        )
        service_name = explicit_service or tool_name.split("_", 1)[0]
        return service_name, tool_name

    def mcp_settings_save(self):
        """Persist preferences only for currently accessible MCP entries."""
        payload = request.get_json(silent=True) or {}
        records = payload.get("records")
        if not isinstance(records, list):
            return jsonify({"error": "MCP records must be a list."}), 400

        saved_secrets = {}
        for saved_record in self.mcp_settings.all():
            secret_fields = self._mcp_secret_fields(saved_record["service"]) | {
                "password"
            }
            for field_name in secret_fields:
                secret = saved_record["settings"].get(field_name)
                if secret:
                    saved_secrets[
                        (
                            saved_record["source"],
                            saved_record["service"],
                            field_name,
                        )
                    ] = secret
        normalized = []
        for record in records:
            if not isinstance(record, dict):
                return jsonify({"error": "Each MCP record must be an object."}), 400
            source = str(record.get("source") or "").strip()
            service_name = str(record.get("service") or "").strip()
            tool_name = str(record.get("tool") or "").strip()
            enabled = record.get("enabled")
            settings = record.get("settings", {})
            if source not in {
                "external",
                "external_tool",
                "llama_service",
                "llama_tool",
            }:
                return jsonify({"error": "A valid MCP record source is required."}), 400
            if not service_name or not isinstance(enabled, bool):
                return jsonify({"error": "MCP service and boolean state are required."}), 400
            if source in {"external_tool", "llama_tool"} and not tool_name:
                return jsonify({"error": "A managed MCP tool name is required."}), 400
            if not isinstance(settings, dict):
                return jsonify({"error": "MCP settings must be an object."}), 400
            settings = self._mcp_runtime_settings(service_name, settings)
            secret_fields = self._mcp_secret_fields(service_name) | {"password"}
            for field_name in secret_fields:
                saved_secret = saved_secrets.get(
                    (source, service_name, field_name)
                )
                if settings.get(field_name) in (None, "") and saved_secret:
                    settings[field_name] = saved_secret
            normalized.append(
                {
                    "source": source,
                    "service": service_name,
                    "tool": tool_name,
                    "enabled": enabled,
                    "settings": settings,
                    "secret_fields": sorted(secret_fields),
                }
            )

        registry = self._mcp_registry()
        eligible = []
        skipped = []
        external_status = {}
        external_settings = {
            item["service"]: item["settings"]
            for item in normalized
            if item["source"] == "external"
        }
        external_enabled = {
            item["service"]: item["enabled"]
            for item in normalized
            if item["source"] == "external"
        }
        cached_external_tools = {
            (tool["service"], tool["tool"])
            for tool in self.mcp_settings.cached_tools()
        }
        for record in (
            item for item in normalized if item["source"].startswith("external")
        ):
            name = record["service"]
            service_enabled = external_enabled.get(name, False)
            if not record["enabled"] or not service_enabled:
                eligible.append(record)
                continue
            if name not in external_status:
                service_settings = external_settings.get(name, {})
                try:
                    external_status[name] = bool(
                        registry.check(
                            name,
                            service_settings.get("endpoint"),
                            service_settings.get("timeout_ms"),
                            service_settings.get("user", ""),
                            service_settings.get("password", ""),
                            settings=service_settings,
                        ).get("online")
                    )
                except (OSError, ValueError, json.JSONDecodeError):
                    external_status[name] = False
            accessible = external_status[name]
            if record["source"] == "external_tool":
                accessible = accessible and (
                    name,
                    record["tool"],
                ) in cached_external_tools
            (eligible if accessible else skipped).append(record)

        managed_records = [
            item for item in normalized if item["source"].startswith("llama_")
        ]
        managed_enabled = {
            item["service"]: item["enabled"]
            for item in managed_records
            if item["source"] == "llama_service"
        }
        enabled_managed_records = [
            item
            for item in managed_records
            if item["enabled"] and managed_enabled.get(item["service"], False)
        ]
        if managed_records and not enabled_managed_records:
            eligible.extend(managed_records)
        elif enabled_managed_records:
            discovery = self.service.llama_managed_tools()
            live_tools = {}
            live_services = set()
            if discovery.get("online"):
                for tool in discovery.get("tools", []):
                    service_name, tool_name = self._managed_tool_identity(tool)
                    if service_name and tool_name:
                        live_services.add(service_name)
                        live_tools[tool_name] = service_name

            saved_records = self.mcp_settings.all()
            service_settings = {
                item["service"]: item["settings"]
                for item in saved_records
                if item["source"] == "llama_service"
            }
            service_settings.update(
                {
                    item["service"]: item["settings"]
                    for item in managed_records
                    if item["source"] == "llama_service"
                }
            )
            managed_status = {}
            enabled_services = {
                item["service"] for item in enabled_managed_records
            }
            for service_name in live_services & enabled_services:
                settings = service_settings.get(service_name, {})
                definitions, test_definition = self._mcp_endpoint_test_setup(
                    service_name,
                    allow_default=False,
                )
                if test_definition is None:
                    managed_status[service_name] = True
                    continue
                access_key = str(test_definition.get("access_key") or "")
                access_definition = definitions.get(access_key, {})
                endpoint = settings.get(access_key)
                if endpoint in (None, ""):
                    endpoint = access_definition.get("default", "")
                try:
                    managed_status[service_name] = bool(
                        registry.test_endpoint(
                            service_name,
                            endpoint,
                            settings.get("timeout_ms", 3000),
                            settings.get("user", ""),
                            settings.get("password", ""),
                            managed=True,
                        ).get("online")
                    )
                except (OSError, ValueError):
                    managed_status[service_name] = False

            for record in managed_records:
                service_name = record["service"]
                if (
                    not record["enabled"]
                    or not managed_enabled.get(service_name, False)
                ):
                    eligible.append(record)
                    continue
                accessible = managed_status.get(service_name, False)
                if record["source"] == "llama_tool":
                    accessible = (
                        accessible
                        and live_tools.get(record["tool"]) == service_name
                    )
                (eligible if accessible else skipped).append(record)

        self.mcp_settings.upsert(eligible)
        for record in normalized:
            if (
                record["source"] == "external"
                and not record["tool"]
                and not record["enabled"]
            ):
                try:
                    stop_dependency = getattr(
                        registry,
                        "stop_dependency",
                        None,
                    )
                    if callable(stop_dependency):
                        stop_dependency(
                            record["service"],
                            record["settings"],
                        )
                except (OSError, ValueError):
                    current_app.logger.exception(
                        "Could not stop MCP dependency for service=%s",
                        record["service"],
                    )
        return jsonify(
            {
                "saved": len(eligible),
                "skipped": [
                    {
                        "source": item["source"],
                        "service": item["service"],
                        "tool": item["tool"],
                    }
                    for item in skipped
                ],
            }
        )

    def save_mineru_settings(self):
        """Validate and persist the MinerU endpoint settings."""
        data = request.get_json(silent=True) or {}
        endpoint = str(data.get("endpoint") or "").strip()
        api_key = str(data.get("api_key") or "").strip()
        timeout = data.get("timeout", DEFAULT_MINERU_TIMEOUT)
        if not endpoint:
            return jsonify({"error": "MinerU endpoint is required."}), 400
        if (
            isinstance(timeout, bool)
            or not isinstance(timeout, int)
            or not MINERU_TIMEOUT_MIN <= timeout <= MINERU_TIMEOUT_MAX
        ):
            return jsonify(
                {"error": "MinerU timeout must be an integer from 1 to 30."}
            ), 400
        if not self._mineru_check(endpoint, api_key, timeout):
            return jsonify({"error": "MinerU endpoint is not reachable."}), 400
        saved = CHAT_SETTINGS.group(
            "mineru",
            {"endpoint": endpoint, "api_key": api_key, "timeout": timeout}
        )
        return jsonify({"message": "MinerU settings saved.", **saved})

    def _requested_generated_documents(self, request_body):
        raw = (request_body or {}).get("grammar_generated_documents")
        if not isinstance(raw, list):
            return []
        directory = Path(current_app.config["GENERATED_DOCUMENT_DIRECTORY"]).resolve()
        documents = []
        for item in raw:
            if not isinstance(item, dict):
                continue
            name = str(item.get("name") or "").strip()
            safe_path = Path(name)
            if not name or safe_path.is_absolute() or ".." in safe_path.parts:
                continue
            file_path = (directory / safe_path).resolve()
            try:
                file_path.relative_to(directory)
            except ValueError:
                continue
            if not file_path.is_file():
                continue
            locator = safe_path.as_posix()
            if locator not in {doc["name"] for doc in documents}:
                documents.append({"name": locator})
        return documents

    @staticmethod
    def _merge_generated_documents(*groups):
        merged = []
        seen = set()
        for group in groups:
            for item in group or []:
                if not isinstance(item, dict):
                    continue
                name = str(item.get("name") or "").strip()
                if not name or name in seen:
                    continue
                seen.add(name)
                merged.append({"name": name})
        return merged

    def grammar_check_document(self):
        """Grammar-check an uploaded text document via local LanguageTool."""
        self._bind_request_tab()
        self.media.ensure_backfilled(self.history)
        data = request.get_json(silent=True) or {}
        filename = str(data.get("filename") or "document.txt").strip() or "document.txt"
        language = str(data.get("language") or "").strip()
        content = data.get("content")
        if not language:
            return jsonify({"error": "Grammar check language is required."}), 400
        if not isinstance(content, str) or not content.strip():
            return jsonify({"error": "Document content is required."}), 400

        extension = Path(filename).suffix.lower()
        if extension not in {".txt", ".md"}:
            return jsonify({"error": "Only .txt and .md files are supported."}), 400

        lt_settings = CHAT_SETTINGS.group("languagetool")
        endpoint = str(
            lt_settings.get("endpoint_url") or "http://127.0.0.1:8081/v2"
        ).strip().rstrip("/")
        timeout_ms = 30000

        requested_level = str(data.get("level") or "").strip().lower()
        if requested_level in {"default", "picky"}:
            lt_settings["level"] = requested_level
        use_annotation = extension != ".txt"
        try:
            result = check_text(
                endpoint,
                language,
                content,
                timeout_ms=timeout_ms,
                use_annotation=use_annotation,
                settings=lt_settings,
            )
        except LanguageToolServiceError as error:
            return jsonify({"error": str(error)}), 502

        corrected = apply_corrections(
            content,
            result.get("matches") or [],
            markup_ranges=result.get("_markup_ranges"),
        )
        output_dir = Path(current_app.config["GENERATED_DOCUMENT_DIRECTORY"])
        output_dir.mkdir(parents=True, exist_ok=True)
        safe_stem = re.sub(
            r"[^A-Za-z0-9._-]+",
            "_",
            Path(filename).stem,
        ).strip("._") or "document"
        output_name = (
            f"{safe_stem}__grammar_corrected__{uuid.uuid4().hex[:8]}{extension}"
        )
        (output_dir / output_name).write_text(
            corrected,
            encoding="utf-8",
            newline="",
        )
        self.media.add_active(
            [
                {
                    "source": "generated",
                    "locator": output_name,
                    "name": output_name,
                    "category": "document",
                }
            ],
            tab_uuid=self._active_tab_uuid(),
        )

        return jsonify(
            {
                "content": corrected,
                "filename": filename,
                "generated_name": output_name,
                "language": language,
                "local_attachments": self._active_attachments(),
            }
        )

    def process_document(self):
        """Process a binary document through the configured MinerU service."""
        self._bind_request_tab()
        self.media.ensure_backfilled(self.history)
        data = request.get_json(silent=True) or {}
        filename = str(data.get("filename") or data.get("name") or "document").strip()
        raw_data = data.get("data")
        if not isinstance(raw_data, str) or not raw_data.strip():
            return jsonify({"error": "Document data is required."}), 400
        try:
            file_bytes = base64.b64decode(raw_data.strip(), validate=True)
        except Exception:
            return jsonify({"error": "Document data must be valid base64."}), 400
        if not file_bytes:
            return jsonify({"error": "Document data is empty."}), 400

        local_filename = self.previews.save_original(raw_data.strip(), filename)
        if not local_filename:
            return jsonify({"error": "Document could not be saved locally."}), 500
        record = self.media.preview_record(
            local_filename,
            filename,
            "document",
        )
        if record:
            self.media.add_active([record], tab_uuid=self._active_tab_uuid())

        settings = CHAT_SETTINGS.group("mineru")
        endpoint = str(settings.get("endpoint") or "").strip().rstrip("/")
        api_key = str(settings.get("api_key") or "").strip()
        if not endpoint:
            return jsonify({"error": "MinerU endpoint is not configured."}), 400
        try:
            extracted = self.document_processing.process(
                endpoint,
                api_key,
                filename,
                file_bytes,
            )
        except ValueError as error:
            return jsonify({"error": str(error)}), 400
        except DocumentProcessingError as error:
            current_app.logger.exception(
                "MinerU document processing failed for %s",
                filename,
            )
            return jsonify({"error": str(error)}), 502
        return jsonify({
            "content": extracted,
            "local_filename": local_filename,
            "attachments": self._active_attachments(),
        })

    def abort(self):
        self._bind_request_tab()
        self.media.ensure_backfilled(self.history)
        deleted = self.history.delete_last()
        if deleted:
            self.media.replace_active_from_messages(
                self.history.messages(), tab_uuid=self._active_tab_uuid()
            )
        return jsonify({"message": "Request aborted.", "deleted": deleted})

    def delete_last_compacted(self):
        self._bind_request_tab()
        self.media.ensure_backfilled(self.history)
        deleted = self.history.delete_last_compacted()
        if deleted:
            self.media.replace_active_from_messages(
                self.history.messages(), tab_uuid=self._active_tab_uuid()
            )
        return jsonify({"message": "Compacted summary deleted.", "deleted": deleted})

    def delete_request(self):
        """Delete one user request and its linked assistant responses."""
        self._bind_request_tab()
        data = request.get_json(silent=True) or {}
        message_id = data.get("message_id")
        try:
            message_id = int(message_id)
        except (TypeError, ValueError):
            return jsonify({"error": "Invalid message id."}), 400
        self.media.ensure_backfilled(self.history)
        deleted = self.history.delete_request(message_id)
        if deleted:
            self.media.replace_active_from_messages(
                self.history.messages(), tab_uuid=self._active_tab_uuid()
            )
        return jsonify({"deleted": deleted})

    def delete_response(self):
        """Delete one assistant response message."""
        self._bind_request_tab()
        data = request.get_json(silent=True) or {}
        message_id = data.get("message_id")
        try:
            message_id = int(message_id)
        except (TypeError, ValueError):
            return jsonify({"error": "Invalid message id."}), 400
        self.media.ensure_backfilled(self.history)
        deleted = self.history.delete_response(message_id)
        if deleted:
            self.media.replace_active_from_messages(
                self.history.messages(), tab_uuid=self._active_tab_uuid()
            )
        return jsonify({"deleted": deleted})

    def update_message(self):
        """Update content for one chat message."""
        self._bind_request_tab()
        data = request.get_json(silent=True) or {}
        message_id = data.get("message_id")
        content = data.get("content")
        try:
            message_id = int(message_id)
        except (TypeError, ValueError):
            return jsonify({"error": "Invalid message id."}), 400
        if not isinstance(content, str):
            return jsonify({"error": "Invalid content."}), 400
        updated = self.history.update_message_content(message_id, content)
        return jsonify({"updated": updated})

    def replace_response(self):
        """Replace one assistant response with another generated response."""
        self._bind_request_tab()
        data = request.get_json(silent=True) or {}
        target_id = data.get("target_id")
        source_id = data.get("source_id")
        try:
            target_id = int(target_id)
            source_id = int(source_id)
        except (TypeError, ValueError):
            return jsonify({"error": "Invalid message id."}), 400
        self.media.ensure_backfilled(self.history)
        replaced = self.history.replace_response_with_message(target_id, source_id)
        if replaced:
            self.media.replace_active_from_messages(
                self.history.messages(), tab_uuid=self._active_tab_uuid()
            )
        return jsonify({"replaced": replaced})

    def set_default_response(self):
        self._bind_request_tab()
        data = request.get_json(silent=True) or {}
        user_message_id = data.get("user_message_id")
        assistant_id = data.get("assistant_id")
        try:
            user_message_id = int(user_message_id)
            assistant_id = int(assistant_id)
        except (TypeError, ValueError):
            return jsonify({"error": "Invalid message id."}), 400
        saved = self.history.set_default_response(user_message_id, assistant_id)
        return jsonify({"saved": saved})

    def set_feedback(self):
        self._bind_request_tab()
        data = request.get_json(silent=True) or {}
        message_id = data.get("message_id")
        feedback = data.get("feedback")
        try:
            message_id = int(message_id)
            feedback = 1 if int(feedback) else 0
        except (TypeError, ValueError):
            return jsonify({"error": "Invalid feedback."}), 400
        saved = self.history.set_feedback(message_id, feedback)
        return jsonify({"saved": saved})

    def set_model_quality(self):
        """Store or clear one optional star rating for an assistant response."""
        self._bind_request_tab()
        data = request.get_json(silent=True) or {}
        message_id = data.get("message_id")
        rating = data.get("rating")
        try:
            message_id = int(message_id)
            rating = normalize_rating(rating)
        except (TypeError, ValueError):
            return jsonify({"error": "Invalid model quality rating."}), 400
        saved = self.history.set_model_quality(message_id, rating)
        if not saved.get("saved"):
            return jsonify({"saved": False})
        totals = None
        if saved.get("model_name"):
            totals = self.quality.apply(
                saved["model_name"],
                saved["previous"],
                saved["rating"],
                provider=saved.get("provider"),
            )
        return jsonify({**saved, "totals": totals})

    def saved_chat(self, action):
        """List, save, load, replace, or delete a named chat."""
        self._bind_request_tab()
        self.media.ensure_backfilled(self.history)
        if action == "list":
            return jsonify({"names": self.history.saved("list", "chat")})
        data = request.get_json(silent=True) or {}
        name = (data.get("name") or "").strip()
        if not name:
            return jsonify({"error": "Chat name is required."}), 400
        active_tab = self.history.active_tab_uuid or self._active_tab_uuid() or ""
        if action == "save":
            tab_setup = self.history.get_tab_setup(active_tab) if active_tab else {"enabled": False, "settings": {}, "exists": False}
            self.history.save_chat_record(name, self.history.messages(), tab_setup)
            self.media.copy_active_to_saved(
                name, tab_uuid=self._active_tab_uuid()
            )
            return jsonify({"message": "Chat saved.", "name": name})
        if action == "load":
            record = self.history.saved_chat_record(name)
            if record is None or record.get("messages") is None:
                return jsonify({"error": "Saved chat not found."}), 404
            saved_messages = record["messages"]
            tab_setup = record.get("tab_setup") or {}
            self.history.messages(
                saved_messages,
                tab_uuid=self.history.active_tab_uuid or "",
            )
            if active_tab and isinstance(tab_setup, dict) and tab_setup.get("exists", True):
                enabled = bool(tab_setup.get("enabled"))
                settings = tab_setup.get("settings")
                if not isinstance(settings, dict):
                    settings = {}
                has_setup = bool(settings) or enabled
                if has_setup or "enabled" in tab_setup:
                    self.history.save_tab_setup(active_tab, enabled, settings)
            self.media.copy_saved_to_active(
                name, tab_uuid=self._active_tab_uuid()
            )
            messages = self._public_messages(
                self._messages_with_context_windows(self.history.messages())
            )
            restored_setup = self.history.get_tab_setup(active_tab) if active_tab else {"enabled": False, "settings": {}, "exists": False}
            return jsonify(
                {
                    "message": "Chat loaded.",
                    "name": name,
                    "messages": messages,
                    "attachments": self._active_attachments(),
                    "tab_setup": restored_setup,
                }
            )
        if action == "replace":
            if self.history.saved("get", "chat", name) is None:
                return jsonify({"error": "Saved chat not found."}), 404
            current_messages = self.history.messages()
            tab_setup = self.history.get_tab_setup(active_tab) if active_tab else {"enabled": False, "settings": {}, "exists": False}
            self.history.save_chat_record(name, current_messages, tab_setup)
            self.media.copy_active_to_saved(
                name, tab_uuid=self._active_tab_uuid()
            )
            return jsonify({"message": "Chat replaced.", "name": name})

        saved = self.history.saved("get", "chat", name)
        if saved is None:
            return jsonify({"error": "Saved chat not found."}), 404
        if not self.history.saved("delete", "chat", name):
            return jsonify({"error": "Saved chat not found."}), 404
        self.history.messages([])
        self.media.delete_scope("saved", name)
        self.media.delete_scope(
            "active", tab_uuid=self._active_tab_uuid() or None
        )
        return jsonify({"message": "Chat deleted.", "name": name})

    def saved_system_prompt(self, action):
        """List, save, load, or delete a named system prompt."""
        if action == "list":
            return jsonify({
                "names": self.history.saved("list", "system_prompt")
            })
        data = request.get_json(silent=True) or {}
        name = (data.get("name") or "").strip()
        if not name:
            return jsonify({"error": "Name is required."}), 400
        if action == "save":
            self.history.saved(
                "save",
                "system_prompt",
                name,
                data.get("content", ""),
            )
            return jsonify({"message": "System prompt saved.", "name": name})
        if action == "load":
            content = self.history.saved("get", "system_prompt", name)
            if content is None:
                return jsonify({"error": "Saved system prompt not found."}), 404
            return jsonify(
                {
                    "message": "System prompt loaded.",
                    "name": name,
                    "content": content,
                }
            )
        if not self.history.saved("delete", "system_prompt", name):
            return jsonify({"error": "Saved system prompt not found."}), 404
        return jsonify({"message": "System prompt deleted.", "name": name})

    def lora_adapters(self):
        """Return detected LoRA adapters for the selected llama.cpp model."""
        model_name = str(request.args.get("model") or "").strip()
        reload = str(request.args.get("reload") or "").strip().lower() in {
            "1",
            "true",
            "yes",
        }
        if not model_name:
            return (
                jsonify(
                    {
                        "configured": False,
                        "online": False,
                        "detected": False,
                        "model": "",
                        "loras": [],
                        "error": "No model selected.",
                    }
                ),
                400,
            )
        result = self.service.detect_llama_loras(model_name, reload=reload)
        status_code = 200 if not result.get("error") else 502
        return jsonify(result), status_code

    def save_lora_settings(self):
        """Persist LoRA adapter switch/scale settings for one model."""
        payload = request.get_json(silent=True) or {}
        model_name = str(payload.get("model") or "").strip()
        loras = payload.get("loras")
        try:
            saved = self.service.save_llama_lora_settings(model_name, loras)
        except ProviderValidationError as error:
            return jsonify({"error": str(error)}), 400
        return jsonify({"message": "LoRA settings saved.", **saved})

    def lora_settings(self):
        """Return saved LoRA settings for one model from the local database."""
        model_name = str(request.args.get("model") or "").strip()
        if not model_name:
            return jsonify({"model": "", "loras": [], "detected": False})
        loras = self.service.saved_llama_lora_settings(model_name)
        return jsonify({"model": model_name, "loras": loras, "detected": bool(loras)})


chat_controller = ChatController()
