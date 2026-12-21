"""Page context for the developer maintenance workspace."""

from flask import current_app, jsonify, request

from models.parameter_storage import MODEL_PARAMETERS
from services.model_providers import ModelProviderService


class MaintenanceController:
    """Provide context for the maintenance page."""

    def __init__(self, parameters=None):
        self.parameters = parameters or MODEL_PARAMETERS

    def context(self):
        """Return context required by the maintenance page."""
        model_groups = self._model_groups()
        self._mark_active_llama_profiles(model_groups)
        return {
            "model_families": self._family_groups(model_groups),
            "model_group_count": len(model_groups),
        }

    def delete_preset_profile(self):
        """Delete one saved preset profile for a model."""
        if not current_app.config.get("DEV_MODE"):
            return jsonify({"error": "Not available."}), 404
        data = request.get_json(silent=True) or {}
        provider = str(data.get("provider") or "").strip()
        model_name = str(data.get("model_name") or "").strip()
        profile_key = str(data.get("profile_key") or "").strip()
        if not provider or not model_name or not profile_key:
            return jsonify({"error": "Missing preset profile identifier."}), 400
        parameter_key = f"{provider}::{model_name}"
        deleted = self.parameters.delete_profile(parameter_key, profile_key)
        if not deleted:
            return jsonify({"error": "Preset profile not found."}), 404
        return jsonify({"ok": True})

    def refresh_preset_profile(self):
        """Delete and re-read one active preset profile from the running model."""
        if not current_app.config.get("DEV_MODE"):
            return jsonify({"error": "Not available."}), 404
        data = request.get_json(silent=True) or {}
        provider = str(data.get("provider") or "").strip()
        model_name = str(data.get("model_name") or "").strip()
        profile_key = str(data.get("profile_key") or "").strip()
        if not provider or not model_name or not profile_key:
            return jsonify({"error": "Missing preset profile identifier."}), 400
        if provider != "llama.cpp":
            return jsonify({"error": "Preset refresh is only available for llama.cpp."}), 400

        service = ModelProviderService()
        try:
            active = service.active_llama_profiles()
        except Exception:
            active = {}
        active_key = active.get(model_name)
        if not active_key or active_key != profile_key:
            return jsonify({"error": "Only the active preset profile can be refreshed."}), 409

        parameter_key = f"{provider}::{model_name}"
        record = self.parameters.value(parameter_key) or {}
        profiles = record.get("n_ctx_profiles")
        profile = profiles.get(profile_key) if isinstance(profiles, dict) else None
        if not isinstance(profile, dict):
            return jsonify({"error": "Preset profile was not restored from provider."}), 502

        preset_text = profile.get("preset")
        preset_text = preset_text.strip() if isinstance(preset_text, str) else ""
        capabilities = profile.get("capabilities")
        if not isinstance(capabilities, dict):
            capabilities = {}
        max_n_ctx = record.get("max_n_ctx")
        if isinstance(max_n_ctx, bool) or not isinstance(max_n_ctx, (int, float)):
            max_n_ctx = None
        else:
            max_n_ctx = int(max_n_ctx)
            if max_n_ctx <= 0:
                max_n_ctx = None
        n_ctx = ModelProviderService._display_n_ctx(record, profile_key)
        n_ctx_percent = None
        if isinstance(n_ctx, (int, float)) and max_n_ctx:
            n_ctx_percent = int(round((float(n_ctx) / max_n_ctx) * 100))

        return jsonify({
            "ok": True,
            "profile": {
                "key": profile_key,
                "hash": self._profile_hash(profile_key),
                "label": self._profile_label(profile_key),
                "preset": preset_text,
                "n_ctx": n_ctx,
                "max_n_ctx": max_n_ctx,
                "n_ctx_percent": n_ctx_percent,
                "active": True,
                **self._capability_values(capabilities),
            },
        })

    def _model_groups(self):
        """Group saved preset profiles by model name."""
        groups = {}
        for parameter_key, record in self.parameters.all().items():
            provider, model_name = self._split_parameter_key(parameter_key)
            profiles = record.get("n_ctx_profiles")
            if not isinstance(profiles, dict) or not profiles:
                continue
            group = groups.setdefault(
                parameter_key,
                {
                    "provider": provider,
                    "model_name": model_name,
                    "profiles": [],
                },
            )
            max_n_ctx = record.get("max_n_ctx")
            if isinstance(max_n_ctx, bool) or not isinstance(max_n_ctx, (int, float)):
                max_n_ctx = None
            else:
                max_n_ctx = int(max_n_ctx)
                if max_n_ctx <= 0:
                    max_n_ctx = None
            for profile_key, profile in profiles.items():
                if not isinstance(profile, dict):
                    continue
                preset_text = profile.get("preset")
                preset_text = (
                    preset_text.strip() if isinstance(preset_text, str) else ""
                )
                capabilities = profile.get("capabilities")
                if not isinstance(capabilities, dict):
                    capabilities = {}
                n_ctx = ModelProviderService._display_n_ctx(record, profile_key)
                n_ctx_percent = None
                if isinstance(n_ctx, (int, float)) and max_n_ctx:
                    n_ctx_percent = int(round((float(n_ctx) / max_n_ctx) * 100))
                group["profiles"].append(
                    {
                        "key": profile_key,
                        "hash": self._profile_hash(profile_key),
                        "label": self._profile_label(profile_key),
                        "preset": preset_text,
                        "n_ctx": n_ctx,
                        "max_n_ctx": max_n_ctx,
                        "n_ctx_percent": n_ctx_percent,
                        **self._capability_values(capabilities),
                    }
                )

        ordered = sorted(
            groups.values(),
            key=lambda item: (item["model_name"].casefold(), item["provider"]),
        )
        for group in ordered:
            group["profiles"].sort(key=lambda item: item["key"])
        return ordered

    def _mark_active_llama_profiles(self, model_groups):
        """Mark rows that match the currently active llama.cpp preset."""
        has_llama = any(group.get("provider") == "llama.cpp" for group in model_groups)
        if not has_llama:
            return
        try:
            service = ModelProviderService()
            active = service.active_llama_profiles()
        except Exception:
            return
        if not active:
            return
        for group in model_groups:
            if group.get("provider") != "llama.cpp":
                continue
            active_key = active.get(group.get("model_name"))
            if not active_key:
                continue
            for profile in group.get("profiles", []):
                if profile.get("key") == active_key:
                    profile["active"] = True

    def _family_groups(self, model_groups):
        """Group model accordions by an automatic base-name family."""
        families = {}
        for group in model_groups:
            family_name = self._family_name(group["model_name"])
            key = family_name.casefold()
            family = families.setdefault(
                key,
                {"name": family_name, "models": []},
            )
            if family_name[:1].isupper() and not family["name"][:1].isupper():
                family["name"] = family_name
            family["models"].append(group)
        ordered = sorted(families.values(), key=lambda item: item["name"].casefold())
        for family in ordered:
            family["models"].sort(
                key=lambda item: (item["model_name"].casefold(), item["provider"])
            )
        return ordered

    def _capability_values(self, capabilities):
        """Return normalized capability columns for one preset profile."""
        modalities = ModelProviderService._display_field(capabilities, "modalities")
        chat_caps = ModelProviderService._display_field(
            capabilities, "chat_template_caps"
        )
        languages = ModelProviderService._display_languages(capabilities)
        moe = ModelProviderService._display_moe(capabilities)
        speculative_type = ModelProviderService._display_speculative_type(
            capabilities
        )

        tool_calls = chat_caps.get("supports_tool_calls") is True
        tool_support = chat_caps.get("supports_tools")
        if tool_support is True:
            tool_call = "full"
        elif tool_calls:
            tool_call = "partial"
        else:
            tool_call = "no"

        return {
            "vision": modalities.get("vision") is True,
            "video": modalities.get("video") is True,
            "audio": modalities.get("audio") is True,
            "tool_call": tool_call,
            "reasoning": chat_caps.get("supports_reasoning_effort") is True,
            "translation": bool(languages),
            "moe": moe,
            "speculative": speculative_type or "",
        }

    @staticmethod
    def _split_parameter_key(parameter_key):
        """Split a stored provider::model key."""
        text = str(parameter_key or "")
        if "::" in text:
            provider, model_name = text.split("::", 1)
            return provider, model_name
        return "", text

    @staticmethod
    def _family_name(model_name):
        """Return the automatic family name from the model name prefix."""
        text = str(model_name or "").strip()
        if not text:
            return "Other"
        cut = len(text)
        for index, char in enumerate(text):
            if index == 0:
                continue
            if char in ("-", "_") or char.isdigit():
                cut = index
                break
        base = text[:cut] if cut < len(text) else text
        base = base.strip("-_ ").strip()
        if not base:
            base = text
        return base[:1].upper() + base[1:].casefold()

    @staticmethod
    def _profile_hash(profile_key):
        """Return the hash portion of a profile key."""
        text = str(profile_key or "")
        if "::" in text:
            return text.rsplit("::", 1)[1]
        return text

    @staticmethod
    def _profile_label(profile_key):
        """Return the mode label portion of a profile key."""
        text = str(profile_key or "")
        if "::" in text:
            return text.split("::", 1)[0]
        return text


maintenance_controller = MaintenanceController()
