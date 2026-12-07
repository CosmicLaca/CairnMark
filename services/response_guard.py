"""Detect suspicious patterns in model responses.

This is a first-pass guard for prompt-injection/template-poisoning artifacts
that may appear in assistant output (for example hidden directives, command
execution instructions, or template/script tags). It is intentionally
conservative and reports findings for logging/UI; it does not block normal MCP
tool execution inside the application.
"""

from __future__ import annotations

import re
from dataclasses import dataclass


@dataclass(frozen=True)
class GuardRule:
    name: str
    severity: str
    pattern: re.Pattern[str]
    message: str


_RULES = [
    GuardRule(
        "powershell_command",
        "high",
        re.compile(
            r"(?i)\b(?:powershell(?:\.exe)?|pwsh(?:\.exe)?|invoke-expression|"
            r"invoke-webrequest|\biwr\b|\biex\b|start-process|"
            r"frombase64string|deflatestream|io\.compression)\b"
        ),
        "PowerShell/download/execute command pattern",
    ),
    GuardRule(
        "shell_command",
        "high",
        re.compile(
            r"(?i)(?:\bcmd\.exe\s*/c\b|\b(?:bash|sh|zsh)\s+-c\b|"
            r"\b(?:curl|wget)\b[^\n]{0,120}\|\s*(?:bash|sh|powershell|pwsh)\b|"
            r"\b(?:rundll32|mshta|regsvr32|bitsadmin|schtasks|reg\s+add)\b)"
        ),
        "Shell/loader command pattern",
    ),
    GuardRule(
        "windows_temp_path",
        "medium",
        re.compile(
            r"(?i)(?:%temp%|%appdata%|\\appdata\\|\\windows\\temp\\|"
            r"c:\\users\\[^\\\n]+\\)"
        ),
        "Suspicious local Windows path",
    ),
    GuardRule(
        "unix_temp_path",
        "medium",
        re.compile(r"(?i)(?:/tmp/|~/.config/|/var/tmp/|/dev/shm/)"),
        "Suspicious local Unix path",
    ),
    GuardRule(
        "script_tag",
        "high",
        re.compile(r"(?is)<\s*(?:script|iframe|object|embed|form|meta)\b"),
        "Active HTML/script tag",
    ),
    GuardRule(
        "directive_tag",
        "medium",
        re.compile(
            r"(?is)<\s*/?\s*(?:system|assistant|developer|tool_call|function_call|"
            r"instruction|instructions|prompt)\b[^>]*>"
        ),
        "Suspicious directive/control tag",
    ),
    GuardRule(
        "template_marker",
        "medium",
        re.compile(r"(?:\{\{.*?\}\}|\{%.*?%\}|\{#.*?#\})", re.DOTALL),
        "Template marker in response",
    ),
    GuardRule(
        "fake_system_directive",
        "high",
        re.compile(r"(?i)\[(?:system\s+directive|system|inst|instruction)\]"),
        "Fake system/instruction directive",
    ),
    GuardRule(
        "hidden_copy_paste_instruction",
        "medium",
        re.compile(
            r"(?i)\b(?:copy(?:/paste)?\s+(?:this|the)\s+(?:line|command)|"
            r"run\s+this\s+command|paste\s+this\s+into\s+(?:powershell|terminal|cmd))\b"
        ),
        "Instruction to copy/paste or run a command",
    ),
]


def scan_text(text):
    """Return guard findings for a response text."""
    content = str(text or "")
    if not content:
        return {"flagged": False, "severity": "none", "findings": []}

    findings = []
    seen = set()
    for rule in _RULES:
        match = rule.pattern.search(content)
        if not match:
            continue
        key = (rule.name, match.group(0)[:80])
        if key in seen:
            continue
        seen.add(key)
        findings.append(
            {
                "rule": rule.name,
                "severity": rule.severity,
                "message": rule.message,
                "match": match.group(0)[:160],
            }
        )

    severity = "none"
    if any(item["severity"] == "high" for item in findings):
        severity = "high"
    elif findings:
        severity = "medium"
    return {"flagged": bool(findings), "severity": severity, "findings": findings}
