"""Allowlist rules for internal command execution.

The model must never execute arbitrary shell commands. CairnMark executes only
registered in-app MCP tool bindings and fixed internal maintenance commands
(application update). This module centralizes that policy.
"""

from __future__ import annotations

from pathlib import Path



REGISTERED_MCP_SERVICES = {
    "mineru",
    "searxng",
    "context7",
    "openmemory",
    "comfyui",
    "playwright",
    "libreoffice",
    "files",
    "git",
    "calculator",
}

UPDATE_REPOSITORY = "https://github.com/CosmicLaca/CairnMark.git"
UPDATE_BRANCH = "main"


def is_registered_mcp_tool(source, service, tool, *, enabled_sources=None):
    """Return True only for known, enabled in-app MCP tool bindings."""
    source_name = str(source or "").strip().lower()
    service_name = str(service or "").strip().lower()
    tool_name = str(tool or "").strip()
    if not tool_name:
        return False
    if source_name not in {"custom", "openrouter"}:
        return False
    if enabled_sources is not None and source_name not in set(enabled_sources):
        return False
    if source_name == "custom" and service_name not in REGISTERED_MCP_SERVICES:
        return False


    if source_name == "openrouter" and not service_name:
        return False
    return True


def is_internal_update_command(command, *, project_root=None):
    """Allow only the fixed git/python commands used by the updater."""
    if not isinstance(command, (list, tuple)) or not command:
        return False
    _ = Path(project_root).resolve() if project_root else None
    exe = str(command[0]).strip().lower()
    exe_name = Path(exe).name
    args = tuple(str(part) for part in command[1:])
    if exe_name == "git":
        allowed = {
            ("rev-parse", "--abbrev-ref", "HEAD"),
            ("rev-parse", "HEAD"),
            ("status", "--porcelain", "--untracked-files=no"),
        }
        if args in allowed:
            return True

        if args == (
            "ls-remote",
            UPDATE_REPOSITORY,
            f"refs/heads/{UPDATE_BRANCH}",
        ):
            return True
        if args == (
            "pull",
            "--ff-only",
            UPDATE_REPOSITORY,
            UPDATE_BRANCH,
        ):
            return True
        return False
    if exe_name in {"python", "python.exe", "python3", "python3.exe"}:
        if (
            len(command) >= 3
            and command[1] == "-m"
            and command[2] == "services.application_updater"
        ):
            return True
        if len(command) != 7 or args[:4] != (
            "-m",
            "pip",
            "install",
            "--disable-pip-version-check",
        ):
            return False
        if args[4] != "-r" or project_root is None:
            return False
        requirements = Path(args[5]).resolve()
        return requirements == Path(project_root).resolve() / "requirements.txt"

    if exe_name == "taskkill":
        return (
            len(args) == 3
            and args[0].lower() == "/pid"
            and args[2].upper() == "/F"
        )
    return False
