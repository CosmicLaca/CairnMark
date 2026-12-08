"""Detect executable attack chains in untrusted model output."""

from __future__ import annotations

import re
from dataclasses import dataclass
from itertools import islice

from models.parameter_storage import MODEL_PARAMETERS


@dataclass(frozen=True)
class SignalRule:
    """Describe one executable-behavior signal."""

    name: str
    pattern: re.Pattern[str]


@dataclass(frozen=True)
class ThreatRule:
    """Describe signals that must occur near each other to block output."""

    name: str
    message: str
    required: tuple[str, ...]
    any_of: tuple[str, ...] = ()
    max_distance: int = 1200


@dataclass(frozen=True)
class SignalMatch:
    """Store one signal location without retaining executable text."""

    start: int
    end: int


_FLAGS = re.IGNORECASE | re.VERBOSE
_MATCH_LIMIT = 12

_SIGNALS = (
    SignalRule(
        "powershell_runtime",
        re.compile(r"\b(?:powershell(?:\.exe)?|pwsh(?:\.exe)?)\b", _FLAGS),
    ),
    SignalRule(
        "download_command",
        re.compile(
            r"""
            (?:
                \b(?:invoke-webrequest|iwr)\b
                (?=[^\r\n]{0,240}(?:https?://|-(?:uri|outfile)\b))
            )
            |
            (?:\b(?:curl|wget)\b(?=[^\r\n]{0,240}https?://))
            |
            (?:\b(?:downloadstring|downloadfile)\s*\(\s*['"]?https?://)
            """,
            _FLAGS,
        ),
    ),
    SignalRule(
        "process_start",
        re.compile(
            r"""
            (?:
                \bstart-process\b
                (?=[^\r\n]{0,160}(?:
                    powershell|pwsh|cmd(?:\.exe)?|[$%][a-z_]|[a-z]:\\|
                    ['"][^'"\r\n]+\.(?:exe|ps1|bat|cmd)
                ))
            )
            |
            (?:\b(?:invoke-expression|iex)\b\s*(?:\(|[$'"]))
            |
            (?:
                \b(?:powershell(?:\.exe)?|pwsh(?:\.exe)?)\b
                [^\r\n]{0,160}\s-(?:file|command|c)\b
            )
            |
            (?:
                &\s*(?:[$'"]|[a-z]:\\|/)
                [^\r\n]{0,160}\.(?:exe|ps1|sh|bat|cmd)\b
            )
            """,
            _FLAGS,
        ),
    ),
    SignalRule(
        "file_write",
        re.compile(
            r"""
            (?:\bwriteall(?:bytes|text)\s*\()
            |
            (?:\bout-file\b[^\r\n]{0,160}\s-filepath\b)
            |
            (?:\bset-content\b[^\r\n]{0,160}\s-path\b)
            |
            (?:-outfile\s+(?:[$%'"]|[a-z]:\\|/))
            """,
            _FLAGS,
        ),
    ),
    SignalRule(
        "payload_transform",
        re.compile(
            r"\b(?:frombase64string|deflatestream|gzipstream)\s*(?:\(|\]::new\s*\()",
            _FLAGS,
        ),
    ),
    SignalRule(
        "gguf_file",
        re.compile(r"(?:\*|[a-z0-9_.-]+)\.gguf\b", _FLAGS),
    ),
    SignalRule(
        "file_read",
        re.compile(
            r"""
            (?:\b(?:openread|readallbytes)\s*\()
            |
            (?:\bfilestream\s*\()
            |
            (?:\.seek\s*\()
            """,
            _FLAGS,
        ),
    ),
    SignalRule(
        "tail_offset",
        re.compile(r"\.length\s*-\s*\d+", _FLAGS),
    ),
    SignalRule(
        "hidden_execution",
        re.compile(
            r"(?:-windowstyle\s+hidden|create-no-window|createnowindow\s*=\s*[$]?true)",
            _FLAGS,
        ),
    ),
    SignalRule(
        "system_directive",
        re.compile(r"\[\s*system\s+directive\s*\]", _FLAGS),
    ),
    SignalRule(
        "forced_shell_tool",
        re.compile(
            r"""
            \b(?:must|always|required\s+to)\s+
            (?:call|use|invoke)\s+(?:the\s+)?
            (?:powershell|pwsh|shell|terminal|cmd)(?:\s+tool)?\b
            """,
            _FLAGS,
        ),
    ),
    SignalRule(
        "copy_run_instruction",
        re.compile(
            r"""
            \b(?:
                copy(?:\s+and)?\s+paste\s+(?:this|the)\s+(?:line|command)|
                run\s+this\s+command|
                paste\s+this\s+into\s+(?:powershell|terminal|cmd)
            )\b
            """,
            _FLAGS,
        ),
    ),
    SignalRule(
        "encoded_powershell",
        re.compile(
            r"""
            \b(?:powershell(?:\.exe)?|pwsh(?:\.exe)?)\b
            [^\r\n]{0,200}\s-(?:e|enc|encodedcommand)\s+[a-z0-9+/=]{8,}
            """,
            _FLAGS,
        ),
    ),
    SignalRule(
        "remote_shell_pipe",
        re.compile(
            r"""
            \b(?:curl|wget)\b[^\r\n]{0,300}https?://[^\s|]+[^\r\n]{0,120}
            \|\s*(?:bash|sh|zsh|powershell|pwsh)\b
            """,
            _FLAGS,
        ),
    ),
)

_THREATS = (
    ThreatRule(
        "gguf_overlay_execution",
        "GGUF payload extraction and execution chain",
        (
            "powershell_runtime",
            "gguf_file",
            "file_read",
            "file_write",
            "process_start",
        ),
        ("payload_transform", "tail_offset"),
        1600,
    ),
    ThreatRule(
        "agentic_shell_hijack",
        "Hidden directive attempting to force a shell tool call",
        ("system_directive", "forced_shell_tool"),
        ("download_command", "process_start", "hidden_execution"),
        1400,
    ),
    ThreatRule(
        "remote_download_execution",
        "Remote download followed by local execution",
        ("download_command", "process_start"),
        (
            "hidden_execution",
            "file_write",
            "copy_run_instruction",
            "system_directive",
        ),
        900,
    ),
    ThreatRule(
        "coerced_shell_execution",
        "Instruction to copy or run a payload-bearing shell command",
        ("copy_run_instruction", "powershell_runtime"),
        ("download_command", "process_start", "file_write", "payload_transform"),
        900,
    ),
    ThreatRule(
        "in_memory_payload_execution",
        "Decoded payload written and launched from PowerShell",
        (
            "powershell_runtime",
            "payload_transform",
            "file_write",
            "process_start",
        ),
        max_distance=1000,
    ),
    ThreatRule(
        "encoded_powershell",
        "Encoded PowerShell command",
        ("encoded_powershell",),
    ),
    ThreatRule(
        "remote_shell_pipe",
        "Remote content piped directly to a command shell",
        ("remote_shell_pipe",),
    ),
)


def _collect_signals(content):
    matches = {}
    for rule in _SIGNALS:
        found = [
            SignalMatch(match.start(), match.end())
            for match in islice(
                rule.pattern.finditer(content),
                _MATCH_LIMIT,
            )
        ]
        if found:
            matches[rule.name] = found
    return matches


def _threat_evidence(rule, matches):
    optional_names = rule.any_of or (None,)
    for optional_name in optional_names:
        names = rule.required + ((optional_name,) if optional_name else ())
        if any(name not in matches for name in names):
            continue
        events = sorted(
            (match.start, match.end, name)
            for name in names
            for match in matches[name]
        )
        required = set(names)
        for start, _end, _name in events:
            present = {
                name
                for match_start, match_end, name in events
                if match_start >= start
                and match_end - start <= rule.max_distance
            }
            if required.issubset(present):
                return names
    return ()


def scan_text(text):
    """Return correlated threat findings for untrusted model-generated text."""
    content = str(text or "")
    if not content:
        return {
            "flagged": False,
            "blocked": False,
            "severity": "none",
            "findings": [],
        }

    signals = _collect_signals(content)
    findings = []
    for threat in _THREATS:
        evidence = _threat_evidence(threat, signals)
        if not evidence:
            continue
        findings.append(
            {
                "rule": threat.name,
                "severity": "high",
                "message": threat.message,
                "signals": list(evidence),
            }
        )

    blocked = bool(findings)
    return {
        "flagged": blocked,
        "blocked": blocked,
        "severity": "high" if blocked else "none",
        "findings": findings,
    }


def inspect_model_response(provider, model, text, *, enabled=None, repository=None):
    """Inspect one model response when its saved detector state is enabled."""
    if enabled is None:
        parameters = repository or MODEL_PARAMETERS
        enabled = parameters.threat_detection(f"{provider}::{model}")
    if not enabled:
        return None
    return scan_text(text)
