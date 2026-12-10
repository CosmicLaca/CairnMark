"""Run supported providers through authenticated local command-line clients."""

import json
import os
import re
import shutil
import subprocess
import tempfile
import tomllib
from pathlib import Path

from services.opencode_runtime import OpenCodeRuntimeClient, OpenCodeRuntimeError


CLI_DEFAULT_MODEL = "__cli_default__"


class CliRuntimeError(RuntimeError):
    """Raised when a local provider CLI cannot complete an operation."""


class ProviderCliRuntime:
    """Expose installed provider clients through one constrained interface."""

    ADAPTERS = {
        "openai": {"command": "codex", "label": "OpenAI.CLI"},
        "anthropic": {"command": "claude", "label": "Anthropic.CLI"},
        "google": {"command": "gemini", "label": "Google Gemini.CLI"},
        "opencode": {"command": "opencode", "label": "OpenCode.CLI"},
        "grok": {"command": "grok", "label": "Grok.CLI"},
    }

    def __init__(
        self,
        executable_finder=shutil.which,
        runner=subprocess.run,
        runtime_directory=None,
        opencode_client=None,
    ):
        self.executable_finder = executable_finder
        self.runner = runner
        self.runtime_directory = Path(
            runtime_directory
            or Path(tempfile.gettempdir()) / "cairnmark-cli-runtime"
        )
        self.opencode = opencode_client or OpenCodeRuntimeClient(
            executable_finder=executable_finder,
            runner=runner,
            runtime_directory=self.runtime_directory / "opencode",
            working_directory=self.runtime_directory,
        )

    @classmethod
    def supports(cls, provider):
        """Return whether Cairnmark has a constrained adapter for a provider."""
        return provider in cls.ADAPTERS

    @classmethod
    def label(cls, provider):
        """Return the selector label used for a provider's CLI transport."""
        adapter = cls.ADAPTERS.get(provider)
        return adapter["label"] if adapter else None

    def is_available(self, provider):
        """Return whether the provider's supported client is installed."""
        if provider == "opencode":
            return self.opencode.is_available()
        adapter = self.ADAPTERS.get(provider)
        return bool(adapter and self._find_executable(adapter["command"]))

    def list_models(self, provider, timeout=60):
        """Return model entries reported or configured by a local client."""
        self._require_available(provider)
        if provider == "opencode":
            try:
                names = self.opencode.list_models()
            except OpenCodeRuntimeError as error:
                raise CliRuntimeError(str(error)) from error
            return [{"id": name, "name": name} for name in names]
        if provider == "grok":
            return self._grok_models(timeout)

        configured = self._configured_model(provider)
        if configured:
            return [{"id": configured, "name": configured}]
        return [
            {
                "id": CLI_DEFAULT_MODEL,
                "name": "Client-configured default",
            }
        ]

    def complete(self, provider, model, messages, timeout=300):
        """Return one text completion using the selected local client."""
        self._require_available(provider)
        if provider == "opencode":
            try:
                return self.opencode.complete(model, messages, timeout=timeout)
            except OpenCodeRuntimeError as error:
                raise CliRuntimeError(str(error)) from error

        system_prompt, conversation = self._conversation(messages)
        handlers = {
            "openai": self._complete_codex,
            "anthropic": self._complete_claude,
            "google": self._complete_gemini,
            "grok": self._complete_grok,
        }
        return handlers[provider](
            model,
            system_prompt,
            conversation,
            timeout,
        )

    def _require_available(self, provider):
        if not self.supports(provider):
            raise CliRuntimeError("This provider has no supported CLI adapter")
        if not self.is_available(provider):
            command = self.ADAPTERS[provider]["command"]
            raise CliRuntimeError(
                f"{command} CLI is not installed or is unavailable on PATH"
            )

    def _find_executable(self, command):
        executable = self.executable_finder(command)
        if executable or self.executable_finder is not shutil.which:
            return executable
        if os.name != "nt":
            return None
        app_data = os.environ.get("APPDATA")
        candidates = []
        if app_data:
            candidates.extend(
                Path(app_data) / "npm" / f"{command}{suffix}"
                for suffix in (".cmd", ".exe")
            )
        candidates.extend(
            (
                Path.home() / ".local" / "bin" / f"{command}.exe",
                Path.home() / f".{command}" / "bin" / f"{command}.exe",
            )
        )
        return next(
            (str(candidate) for candidate in candidates if candidate.is_file()),
            None,
        )

    @staticmethod
    def _conversation(messages):
        system_parts = []
        turns = []
        for message in messages or []:
            if not isinstance(message, dict):
                continue
            role = str(message.get("role") or "user").lower()
            content = str(message.get("content") or "")
            if role == "system":
                system_parts.append(content)
            else:
                label = "Assistant" if role == "assistant" else "User"
                turns.append(f"{label}:\n{content}")
        return "\n\n".join(system_parts), "\n\n".join(turns)

    @staticmethod
    def _environment():
        environment = os.environ.copy()
        if os.name == "nt" and not environment.get("HOME"):
            user_profile = environment.get("USERPROFILE")
            if user_profile:
                environment["HOME"] = user_profile
        for name in (
            "ANTHROPIC_API_KEY",
            "GEMINI_API_KEY",
            "GOOGLE_API_KEY",
            "OPENAI_API_KEY",
            "OPENCODE_API_KEY",
            "XAI_API_KEY",
        ):
            environment.pop(name, None)
        return environment

    def _run(self, provider, command, timeout, *, input_text=None):
        self.runtime_directory.mkdir(parents=True, exist_ok=True)
        creation_flags = subprocess.CREATE_NO_WINDOW if os.name == "nt" else 0
        try:
            result = self.runner(
                command,
                cwd=str(self.runtime_directory),
                env=self._environment(),
                input=input_text,
                capture_output=True,
                text=True,
                encoding="utf-8",
                errors="replace",
                timeout=timeout,
                check=False,
                creationflags=creation_flags,
            )
        except subprocess.TimeoutExpired as error:
            raise CliRuntimeError(
                f"{self.ADAPTERS[provider]['label']} request timed out"
            ) from error
        except OSError as error:
            raise CliRuntimeError(
                f"{self.ADAPTERS[provider]['label']} could not be started"
            ) from error
        if result.returncode != 0:
            message = self._safe_error(result.stderr or result.stdout)
            raise CliRuntimeError(
                message
                or f"{self.ADAPTERS[provider]['label']} request failed"
            )
        return str(result.stdout or "")

    @staticmethod
    def _safe_error(value):
        text = str(value or "").strip()
        if not text:
            return ""
        lines = [line.strip() for line in text.splitlines() if line.strip()]
        return " ".join(lines[-3:])[:1000]

    @staticmethod
    def _model_arguments(model):
        return [] if model == CLI_DEFAULT_MODEL else ["--model", str(model)]

    def _complete_codex(self, model, system_prompt, conversation, timeout):
        executable = self._find_executable("codex")
        prompt = "\n\n".join(
            part for part in (system_prompt, conversation) if part
        )
        self.runtime_directory.mkdir(parents=True, exist_ok=True)
        with tempfile.NamedTemporaryFile(
            mode="w",
            encoding="utf-8",
            suffix=".txt",
            dir=self.runtime_directory,
            delete=False,
        ) as output_file:
            output_path = Path(output_file.name)
        try:
            command = [
                executable,
                "exec",
                "--ephemeral",
                "--ignore-rules",
                "--skip-git-repo-check",
                "--sandbox",
                "read-only",
                "--output-last-message",
                str(output_path),
                *self._model_arguments(model),
                "-",
            ]
            self._run("openai", command, timeout, input_text=prompt)
            content = output_path.read_text(encoding="utf-8").strip()
        finally:
            try:
                output_path.unlink()
            except OSError:
                pass
        if not content:
            raise CliRuntimeError("OpenAI.CLI returned an empty response")
        return content, {"prompt_tokens": 0, "completion_tokens": 0}

    def _complete_claude(self, model, system_prompt, conversation, timeout):
        command = [
            self._find_executable("claude"),
            "--print",
            "--output-format",
            "json",
            "--no-session-persistence",
            "--tools",
            "",
            *self._model_arguments(model),
        ]
        if system_prompt:
            command.extend(("--system-prompt", system_prompt))
        output = self._run(
            "anthropic", command, timeout, input_text=conversation
        )
        try:
            payload = json.loads(output)
        except json.JSONDecodeError as error:
            raise CliRuntimeError("Anthropic.CLI returned invalid JSON") from error
        content = str(payload.get("result") or "").strip()
        if not content:
            raise CliRuntimeError("Anthropic.CLI returned an empty response")
        usage = payload.get("usage") if isinstance(payload.get("usage"), dict) else {}
        return content, {
            "prompt_tokens": int(usage.get("input_tokens") or 0),
            "completion_tokens": int(usage.get("output_tokens") or 0),
        }

    def _complete_gemini(self, model, system_prompt, conversation, timeout):
        prompt = "\n\n".join(
            part for part in (system_prompt, conversation) if part
        )
        command = [
            self._find_executable("gemini"),
            "--prompt",
            "Return only the next assistant message.",
            "--output-format",
            "json",
            "--approval-mode",
            "plan",
            *self._model_arguments(model),
        ]
        output = self._run("google", command, timeout, input_text=prompt)
        try:
            payload = json.loads(output)
        except json.JSONDecodeError as error:
            raise CliRuntimeError("Google Gemini.CLI returned invalid JSON") from error
        content = str(
            payload.get("response") or payload.get("result") or ""
        ).strip()
        if not content:
            raise CliRuntimeError("Google Gemini.CLI returned an empty response")
        return content, {"prompt_tokens": 0, "completion_tokens": 0}

    def _grok_models(self, timeout):
        command = [self._find_executable("grok"), "models"]
        output = self._run("grok", command, timeout)
        names = []
        for raw_line in output.splitlines():
            match = re.match(r"\s*[-*]\s+([^\s(]+)", raw_line)
            if match:
                names.append(match.group(1))
        names = list(dict.fromkeys(names))
        if not names:
            raise CliRuntimeError("Grok.CLI did not return any available models")
        return [{"id": name, "name": name} for name in names]

    def _complete_grok(self, model, system_prompt, conversation, timeout):
        self.runtime_directory.mkdir(parents=True, exist_ok=True)
        prompt_path = None
        try:
            with tempfile.NamedTemporaryFile(
                mode="w",
                encoding="utf-8",
                suffix=".txt",
                dir=self.runtime_directory,
                delete=False,
            ) as prompt_file:
                prompt_file.write(conversation)
                prompt_path = Path(prompt_file.name)
            command = [
                self._find_executable("grok"),
                "--prompt-file",
                str(prompt_path),
                "--output-format",
                "json",
                "--permission-mode",
                "plan",
                "--tools",
                "",
                "--disable-web-search",
                *self._model_arguments(model),
            ]
            if system_prompt:
                command.extend(("--system-prompt-override", system_prompt))
            output = self._run("grok", command, timeout)
        finally:
            if prompt_path is not None:
                try:
                    prompt_path.unlink()
                except OSError:
                    pass
        try:
            payload = json.loads(output)
        except json.JSONDecodeError:
            content = output.strip()
        else:
            content = str(
                payload.get("result")
                or payload.get("response")
                or payload.get("content")
                or ""
            ).strip()
        if not content:
            raise CliRuntimeError("Grok.CLI returned an empty response")
        return content, {"prompt_tokens": 0, "completion_tokens": 0}

    def _configured_model(self, provider):
        readers = {
            "openai": self._codex_model,
            "anthropic": self._claude_model,
            "google": self._gemini_model,
        }
        try:
            return readers[provider]()
        except (OSError, ValueError, TypeError, json.JSONDecodeError):
            return None

    @staticmethod
    def _codex_model():
        path = Path.home() / ".codex" / "config.toml"
        with path.open("rb") as config_file:
            data = tomllib.load(config_file)
        model = data.get("model")
        return str(model).strip() if model else None

    @staticmethod
    def _json_model(paths):
        for path in paths:
            if not path.is_file():
                continue
            data = json.loads(path.read_text(encoding="utf-8"))
            model = data.get("model") if isinstance(data, dict) else None
            if isinstance(model, dict):
                model = model.get("name") or model.get("id")
            if model:
                return str(model).strip()
        return None

    def _claude_model(self):
        return self._json_model(
            (
                Path.home() / ".claude" / "settings.json",
                Path.home() / ".claude.json",
            )
        )

    def _gemini_model(self):
        return self._json_model((Path.home() / ".gemini" / "settings.json",))
