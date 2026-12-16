"""Direct LanguageTool API helpers for local grammar correction."""

from __future__ import annotations

import json
import re
import urllib.error
import urllib.parse
import urllib.request


class LanguageToolServiceError(RuntimeError):
    """Raised when the local LanguageTool API cannot complete a request."""


FENCED_BLOCK_PATTERN = re.compile(
    r"(^```[^\n\r]*\r?\n.*?^```[ \t]*\r?$|^~~~[^\n\r]*\r?\n.*?^~~~[ \t]*\r?$)",
    re.MULTILINE | re.DOTALL,
)
INLINE_CODE_PATTERN = re.compile(r"`+[^`\n\r]+`+")
HTML_TAG_PATTERN = re.compile(r"<!--.*?-->|<[A-Za-z/!][^>\n\r]*>", re.DOTALL)
MARKDOWN_LINK_DESTINATION_PATTERN = re.compile(
    r"(!?\[[^\]]*\])(\((?:[^()\n\r]|\([^()\n\r]*\))*\))"
)
MARKDOWN_DESTINATION_PATTERN = re.compile(r"(?<=\])\((?:<[^>\r\n]+>|[^)\r\n]+)\)")
URL_PATTERN = re.compile(r"https?://[^\s<>\]\)]+")
TECHNICAL_TOKEN_PATTERN = re.compile(
    r"(?:[A-Za-z0-9]+\.[A-Za-z0-9]+)"  # llama.cpp, .md
    r"|(?:[a-z]+[A-Z][A-Za-z0-9]*)"  # camelCase / OpenCode
    r"|(?:[A-Z]+[A-Z][a-z]+[A-Za-z0-9]*)"  # CairnMark
    r"|(?:[A-Za-z]+[0-9]+[A-Za-z0-9]*)"  # v2ray style
)


def _merge_ranges(ranges):
    if not ranges:
        return []
    merged = []
    for start, end in sorted(ranges):
        if not merged or start > merged[-1][1]:
            merged.append([start, end])
        elif end > merged[-1][1]:
            merged[-1][1] = end
    return [(start, end) for start, end in merged]


def _text_offset_to_source(text_map, offset):
    """Map an offset in annotation text-only space to source offset."""
    if not text_map:
        return offset
    for text_start, source_start, length in text_map:
        if text_start <= offset <= text_start + length:
            return source_start + (offset - text_start)
    # Past end: map relative to last segment.
    last_text, last_source, last_len = text_map[-1]
    if offset >= last_text + last_len:
        return last_source + last_len + (offset - (last_text + last_len))
    return offset


def _map_match_to_source(match, text_map):
    """Return a copy of match with source-space offset/length when possible."""
    if not isinstance(match, dict):
        return None
    offset = match.get("offset")
    length = match.get("length")
    if not isinstance(offset, int) or not isinstance(length, int):
        return None
    source_offset = _text_offset_to_source(text_map, offset)
    source_end = _text_offset_to_source(text_map, offset + length)
    if source_end < source_offset:
        return None
    mapped = dict(match)
    mapped["offset"] = source_offset
    mapped["length"] = source_end - source_offset
    return mapped


def _protected_ranges(text):
    ranges = []
    for pattern in (
        FENCED_BLOCK_PATTERN,
        INLINE_CODE_PATTERN,
        HTML_TAG_PATTERN,
        MARKDOWN_DESTINATION_PATTERN,
        URL_PATTERN,
    ):
        for match in pattern.finditer(text):
            start, end = match.span()
            if end > start:
                ranges.append((start, end))
    for match in MARKDOWN_LINK_DESTINATION_PATTERN.finditer(text):
        start, end = match.span(2)
        if end > start:
            ranges.append((start, end))
    return _merge_ranges(ranges)


def build_markup_annotations(text):
    """Split text into LanguageTool text/markup annotations."""
    source = str(text or "")
    ranges = _protected_ranges(source)
    annotations = []
    text_map = []  # list of (text_start, source_start, length)
    position = 0
    text_pos = 0
    for start, end in ranges:
        if start > position:
            chunk = source[position:start]
            annotations.append({"text": chunk})
            text_map.append((text_pos, position, len(chunk)))
            text_pos += len(chunk)
        annotations.append({"markup": source[start:end]})
        position = end
    if position < len(source):
        chunk = source[position:]
        annotations.append({"text": chunk})
        text_map.append((text_pos, position, len(chunk)))
        text_pos += len(chunk)
    if not annotations:
        annotations.append({"text": source})
        text_map.append((0, 0, len(source)))
    return annotations, ranges, text_map


def _match_overlaps_ranges(offset, length, ranges):
    start = offset
    end = offset + length
    for range_start, range_end in ranges:
        if start < range_end and end > range_start:
            return True
        if range_start >= end:
            break
    return False


def _touches_technical_token(source, offset, length):
    start = offset
    while start > 0 and re.match(r"[A-Za-z0-9._/-]", source[start - 1]):
        start -= 1
    end = offset + length
    while end < len(source) and re.match(r"[A-Za-z0-9._/-]", source[end]):
        end += 1
    token = source[start:end]
    return bool(TECHNICAL_TOKEN_PATTERN.search(token))


def fetch_languages(endpoint, timeout_ms=3000):
    """Return language metadata from a local LanguageTool server."""
    base = str(endpoint or "").strip().rstrip("/")
    request = urllib.request.Request(
        f"{base}/languages",
        headers={"Accept": "application/json"},
    )
    try:
        with urllib.request.urlopen(request, timeout=max(0.25, timeout_ms / 1000)) as response:
            payload = json.loads(response.read().decode("utf-8"))
    except (OSError, TimeoutError, urllib.error.URLError, ValueError, json.JSONDecodeError) as error:
        raise LanguageToolServiceError("LanguageTool endpoint is not reachable.") from error
    if not isinstance(payload, list):
        raise LanguageToolServiceError("LanguageTool languages response is invalid.")
    languages = []
    for item in payload:
        if not isinstance(item, dict):
            continue
        code = str(item.get("longCode") or item.get("code") or "").strip()
        name = str(item.get("name") or code).strip()
        if code:
            languages.append({"code": code, "name": name})
    return languages


def check_text(endpoint, language, text, timeout_ms=30000, *, use_annotation=True, settings=None):
    """Run a LanguageTool check request and return the parsed payload."""
    base = str(endpoint or "").strip().rstrip("/")
    source = str(text or "")
    settings = settings if isinstance(settings, dict) else {}

    params = {
        "language": str(language or "").strip(),
    }
    # Always send full text to preserve structure/offsets. Use markup ranges only
    # to prevent applying corrections inside protected markup.
    _, markup_ranges, _text_map = build_markup_annotations(source)
    params["text"] = source

    allowed = {
        "mother_tongue": "motherTongue",
        "preferred_variants": "preferredVariants",
        "enabled_rules": "enabledRules",
        "disabled_rules": "disabledRules",
        "enabled_categories": "enabledCategories",
        "disabled_categories": "disabledCategories",
        "enabled_only": "enabledOnly",
        "level": "level",
        "dicts": "dicts",
        "username": "username",
        "access_token": "apiKey",
        "api_key": "apiKey",
    }
    for source_key, param_name in allowed.items():
        value = settings.get(source_key)
        if value is None:
            value = settings.get(param_name)
        if value is None:
            continue
        value = str(value).strip()
        if value:
            params[param_name] = value

    # Safe default for technical docs when no explicit value was saved.
    if not str(params.get("disabledCategories") or "").strip():
        params["disabledCategories"] = "TYPOS"
    if not str(params.get("level") or "").strip():
        params["level"] = "default"

    body = urllib.parse.urlencode(params).encode("utf-8")
    request = urllib.request.Request(
        f"{base}/check",
        data=body,
        headers={
            "Accept": "application/json",
            "Content-Type": "application/x-www-form-urlencoded",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(request, timeout=max(1, timeout_ms / 1000)) as response:
            payload = json.loads(response.read().decode("utf-8"))
    except (OSError, TimeoutError, urllib.error.URLError, ValueError, json.JSONDecodeError) as error:
        raise LanguageToolServiceError("LanguageTool check request failed.") from error
    if not isinstance(payload, dict):
        raise LanguageToolServiceError("LanguageTool check response is invalid.")
    payload["_markup_ranges"] = markup_ranges
    return payload


def apply_corrections(text, matches, *, markup_ranges=None):
    """Apply first LanguageTool replacements in reverse offset order."""
    source = str(text or "")
    replacements = []
    for match in matches or []:
        if not isinstance(match, dict):
            continue
        offset = match.get("offset")
        length = match.get("length")
        options = match.get("replacements") or []
        if not isinstance(offset, int) or not isinstance(length, int):
            continue
        if offset < 0 or length < 0 or offset + length > len(source):
            continue
        if markup_ranges and _match_overlaps_ranges(offset, length, markup_ranges):
            continue
        source_chunk = source[offset : offset + length]
        if "\n" in source_chunk or "\r" in source_chunk:
            continue
        if TECHNICAL_TOKEN_PATTERN.search(source_chunk):
            continue
        if _touches_technical_token(source, offset, length):
            continue
        rule = match.get("rule") or {}
        category = str((rule.get("category") or {}).get("id") or "")
        rule_id = str(rule.get("id") or "")
        # Preserve proper nouns / technical names in mixed-language docs.
        if category == "TYPOS" and re.search(r"[A-Z]", source_chunk):
            continue
        replacement = None
        if isinstance(options, list):
            for option in options:
                if isinstance(option, dict) and isinstance(option.get("value"), str):
                    replacement = option["value"]
                    break
        if replacement is None:
            continue
        if "\n" in replacement or "\r" in replacement:
            continue
        # Guard against broken LT case-rule suggestions around markup/punctuation.
        if category == "CASING" or rule_id.endswith("_CASE"):
            if source_chunk.lower() != replacement.lower():
                continue
        # Guard against malformed symbol replacements (e.g. broken copyright match).
        if rule_id == "COPYRIGHT":
            if source_chunk.strip().lower() not in {"(c)", "c"}:
                continue
        replacements.append((offset, length, replacement))

    selected = []
    last_start = None
    for offset, length, replacement in sorted(
        replacements, key=lambda item: (item[0], item[1]), reverse=True
    ):
        end = offset + length
        if last_start is not None and end > last_start:
            continue
        selected.append((offset, length, replacement))
        last_start = offset

    for offset, length, replacement in selected:
        source = source[:offset] + replacement + source[offset + length :]
    return source
