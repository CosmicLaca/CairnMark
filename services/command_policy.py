"""Allowlist rules for internal command execution.

The model must never execute arbitrary shell commands. CairnMark executes only
registered in-app MCP tool bindings and fixed internal maintenance commands
(application update). This module centralizes that policy.
"""

from __future__ import annotations

from pathlib import Path


# Internal MCP services that the app may execute when enabled by settings.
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
    # OpenRouter MCP tools are provider-managed but still only exposed when
    # explicitly enabled/configured by the app settings.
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
        # ls-remote/pull use fixed remote+branch; validate shape.
        if len(args) == 4 and args[0] == "ls-remote":
            return True
        if len(args) == 4 and args[:2] == ("pull", "--ff-only"):
            return True
        return False
    if exe_name in {"python", "python.exe", "python3", "python3.exe"}:
        # Detached updater launch: python -m services.application_updater ...
        return len(command) >= 3 and command[1] == "-m" and str(command[2]).startswith("services.application_updater")
    # Windows parent-stop fallback is fixed.
    if exe_name == "taskkill":
        return len(args) == 3 and args[0].lower() == "/pid" and args[2].upper() == "/F".upper()
    return False
