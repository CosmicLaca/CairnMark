"""Run OpenCode models through the installed OpenCode runtime."""

import json
import os
import shutil
import subprocess
import tempfile
from pathlib import Path


class OpenCodeRuntimeError(RuntimeError):
    """Raised when the local OpenCode runtime cannot complete a request."""


class OpenCodeRuntimeClient:
    """Use OpenCode's authenticated CLI and official read-only agent."""

    def __init__(
        self,
        executable_finder=shutil.which,
        runner=subprocess.run,
        runtime_directory=None,
        working_directory=None,
    ):
        self.executable_finder = executable_finder
        self.runner = runner
        self.runtime_directory = Path(
            runtime_directory
            or Path(tempfile.gettempdir()) / "cairnmark-opencode-runtime"
        )
        self.working_directory = Path(working_directory or Path.cwd())

    def is_available(self):
        """Return whether the OpenCode executable is available to Cairnmark."""
        return bool(self._find_executable())

    def list_models(self, timeout=60):
        """Return model identifiers visible to the installed OpenCode CLI."""
        executable = self._find_executable()
        if not executable:
            raise OpenCodeRuntimeError(
                "OpenCode CLI is not installed or is unavailable on PATH"
            )
        environment = os.environ.copy()
        environment.pop("OPENCODE_API_KEY", None)
        creation_flags = subprocess.CREATE_NO_WINDOW if os.name == "nt" else 0
        try:
            result = self.runner(
                [executable, "models"],
                cwd=str(self.working_directory),
                env=environment,
                capture_output=True,
                text=True,
                encoding="utf-8",
                errors="replace",
                timeout=timeout,
                check=False,
                creationflags=creation_flags,
            )
        except subprocess.TimeoutExpired as error:
            raise OpenCodeRuntimeError(
                "OpenCode model discovery timed out"
            ) from error
        except OSError as error:
            raise OpenCodeRuntimeError(
                "OpenCode runtime could not be started"
            ) from error
        models = sorted(
            {
                line.strip()
                for line in str(result.stdout or "").splitlines()
                if line.strip() and "/" in line
            },
            key=str.casefold,
        )
        if result.returncode != 0 or not models:
            message = str(result.stderr or "").strip()
            raise OpenCodeRuntimeError(
                message or "OpenCode did not return any available models"
            )
        return models

    def _find_executable(self):
        """Locate OpenCode through PATH or its standard user installation."""
        executable = self.executable_finder("opencode")
        if executable or self.executable_finder is not shutil.which:
            return executable

        candidates = [Path.home() / ".opencode" / "bin" / "opencode"]
        if os.name == "nt":
            candidates.append(
                Path.home() / ".opencode" / "bin" / "opencode.exe"
            )
            app_data = os.environ.get("APPDATA")
            if app_data:
                candidates.append(Path(app_data) / "npm" / "opencode.cmd")
        return next(
            (str(candidate) for candidate in candidates if candidate.is_file()),
            None,
        )

    @staticmethod
    def _conversation_document(messages):
        system_parts = []
        conversation = []
        for message in messages or []:
            if not isinstance(message, dict):
                continue
            role = str(message.get("role") or "user")
            content = str(message.get("content") or "")
            if role == "system":
                system_parts.append(content)
                continue
            if role not in {"user", "assistant"}:
                role = "user"
            conversation.append({"role": role, "content": content})
        return {
            "system_instruction": "\n\n".join(system_parts),
            "messages": conversation,
        }

    @staticmethod
    def _parse_output(output):
        text_parts = []
        usage = {"prompt_tokens": 0, "completion_tokens": 0}
        error_message = None
        session_id = None
        for raw_line in str(output or "").splitlines():
            try:
                event = json.loads(raw_line)
            except (TypeError, json.JSONDecodeError):
                continue
            if not isinstance(event, dict):
                continue
            if event.get("sessionID"):
                session_id = str(event["sessionID"])
            part = event.get("part")
            if isinstance(part, dict) and part.get("type") == "text":
                text_parts.append(str(part.get("text") or ""))
            if isinstance(part, dict) and part.get("type") == "step-finish":
                tokens = part.get("tokens")
                if isinstance(tokens, dict):
                    usage = {
                        "prompt_tokens": int(tokens.get("input") or 0),
                        "completion_tokens": int(tokens.get("output") or 0),
                    }
            runtime_error = event.get("error")
            if isinstance(runtime_error, dict) and runtime_error.get("message"):
                error_message = str(runtime_error["message"])
            if event.get("message"):
                error_message = str(event["message"])
        return "".join(text_parts), usage, error_message, session_id

    def _delete_session(
        self,
        executable,
        session_id,
        environment,
        timeout,
        creation_flags,
    ):
        """Best-effort cleanup for one archived transport session."""
        if not session_id:
            return
        command = [
            executable,
            "session",
            "delete",
            "--standalone",
            "--log-level",
            "none",
            session_id,
        ]
        try:
            self.runner(
                command,
                cwd=str(self.working_directory),
                env=environment,
                capture_output=True,
                text=True,
                encoding="utf-8",
                errors="replace",
                timeout=min(timeout, 30),
                check=False,
                creationflags=creation_flags,
            )
        except (OSError, subprocess.TimeoutExpired):
            pass

    def complete(self, model, messages, timeout=300):
        """Return a completion using OpenCode's auth and selected model."""
        executable = self._find_executable()
        if not executable:
            raise OpenCodeRuntimeError(
                "OpenCode CLI is not installed or is unavailable on PATH"
            )
        self.runtime_directory.mkdir(parents=True, exist_ok=True)
        document = self._conversation_document(messages)
        prompt_path = None
        try:
            with tempfile.NamedTemporaryFile(
                mode="w",
                encoding="utf-8",
                suffix=".json",
                prefix="conversation-",
                dir=self.runtime_directory,
                delete=False,
            ) as prompt_file:
                json.dump(document, prompt_file, ensure_ascii=False)
                prompt_path = Path(prompt_file.name)

            command = [
                executable,
                "run",
                "--standalone",
                "--archived",
                "--format",
                "json",
                "--log-level",
                "none",
                "--agent",
                "plan",
                "--model",
                str(model),
                "--file",
                str(prompt_path),
                (
                    "Continue the attached conversation and return only the "
                    "next assistant message. Do not inspect workspace files "
                    "or use tools."
                ),
            ]
            environment = os.environ.copy()
            environment.pop("OPENCODE_API_KEY", None)
            creation_flags = (
                subprocess.CREATE_NO_WINDOW if os.name == "nt" else 0
            )
            try:
                result = self.runner(
                    command,
                    cwd=str(self.working_directory),
                    env=environment,
                    capture_output=True,
                    text=True,
                    encoding="utf-8",
                    errors="replace",
                    timeout=timeout,
                    check=False,
                    creationflags=creation_flags,
                )
            except subprocess.TimeoutExpired as error:
                raise OpenCodeRuntimeError(
                    "OpenCode runtime request timed out"
                ) from error
            except OSError as error:
                raise OpenCodeRuntimeError(
                    "OpenCode runtime could not be started"
                ) from error

            content, usage, output_error, session_id = self._parse_output(
                result.stdout
            )
            try:
                if result.returncode != 0 or not content:
                    message = output_error or "OpenCode runtime request failed"
                    raise OpenCodeRuntimeError(message)
                return content, usage
            finally:
                self._delete_session(
                    executable,
                    session_id,
                    environment,
                    timeout,
                    creation_flags,
                )
        finally:
            if prompt_path is not None:
                try:
                    prompt_path.unlink()
                except OSError:
                    pass
