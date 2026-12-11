"""Assign benchmark items to one mutually exclusive evaluation branch."""

import re

from services.benchmark_code_evaluation import requires_python_ast

PYTHON_EXACT = "python_exact"
PYTHON_NUMERIC = "python_numeric"
PYTHON_OPEN_SHORT = "python_open_short"
LLM_OPEN = "llm_open"
LLM_EXACT_TEXT = "llm_exact_text"
EMBEDDING_OPEN = "embedding_open"
DEFERRED_EMBEDDING = EMBEDDING_OPEN
UNSUPPORTED = "unsupported"
SHORT_ANSWER_MAX_CHARACTERS = 80
SHORT_ANSWER_MAX_TOKENS = 18


def is_short_text(text):
    """Return whether text is compact enough for non-LLM comparison."""
    if not isinstance(text, str):
        return False
    stripped = text.strip()
    return (
        bool(stripped)
        and len(stripped) <= SHORT_ANSWER_MAX_CHARACTERS
        and len(re.findall(r"\w+|[^\w\s]", stripped))
        <= SHORT_ANSWER_MAX_TOKENS
    )


def is_short_answer(answer):
    """Return whether an answer is compact enough for non-LLM comparison."""
    if not isinstance(answer, dict):
        return False
    return is_short_text(answer.get("model_answer"))


def has_only_long_references(item):
    """Return whether every usable declared answer reference is long-form."""
    if not isinstance(item, dict):
        return False
    accepted_answers = item.get("accepted_answers", [])
    if not isinstance(accepted_answers, list):
        accepted_answers = []
    references = [item.get("response"), *accepted_answers]
    usable = [
        value for value in references
        if isinstance(value, str) and value.strip()
    ]
    return bool(usable) and all(not is_short_text(value) for value in usable)


def _looks_like_code(value):
    if not isinstance(value, str):
        return False
    return bool(
        re.search(
            r"(^|\n)\s*(?:def|class|function|import|from|public|private|"
            r"protected|static|fn|let|const|var|select)\b",
            value,
            re.IGNORECASE,
        )
        or "=>" in value
        or ("return " in value and any(mark in value for mark in "{}();"))
    )


def is_implementation_item(item):
    """Return whether an item requests executable code as its answer."""
    if not isinstance(item, dict):
        return False
    request = str(item.get("request") or "")
    asks_for_implementation = bool(
        re.search(
            r"\b(?:implement|write|create|define|provide|construct)\b",
            request,
            re.IGNORECASE,
        )
    )
    names_code_artifact = bool(
        re.search(
            r"\b(?:code|function|method|class|decorator|query|regex|program|"
            r"algorithm|component|script)\b",
            request,
            re.IGNORECASE,
        )
    )
    return asks_for_implementation and (
        names_code_artifact or _looks_like_code(item.get("response"))
    )


def is_ordered_structured_result_item(item):
    """Return whether correctness depends on multiple ordered result values."""
    if not isinstance(item, dict):
        return False
    request = str(item.get("request") or "")
    response = str(item.get("response") or "")
    order_language = bool(
        re.search(r"\b(?:first|second|twice|two times|in order)\b", request, re.I)
        or (
            re.search(r"\bfirst\b", response, re.I)
            and re.search(r"\bsecond\b", response, re.I)
        )
    )
    structured_values = re.findall(
        r"`\s*(?:\[[^`\r\n]*\]|\([^`\r\n]*\)|\{[^`\r\n]*\})\s*`",
        response,
    )
    return order_language and len(structured_values) >= 2


def is_long_prose_exact(item):
    """Return whether an exact item is really a prose-equivalence problem."""
    if item.get("answer_type") != "exact":
        return False
    response = item.get("response")
    if not isinstance(response, str):
        return False
    if len(re.findall(r"[A-Za-z]+(?:'[A-Za-z]+)?", response)) <= 5:
        return False
    lowered = response.casefold()
    if "grid-template-areas" in lowered:
        return False
    if "\n" in response or "\r" in response:
        return False
    if re.search(r"[{}\[\];]", response):
        return False
    return True


def evaluation_branch(item, answer=None):
    """Return the evaluation branch for an item or one answer occurrence."""
    if not isinstance(item, dict):
        return UNSUPPORTED
    key_points = item.get("key_points")
    if not isinstance(key_points, list):
        return UNSUPPORTED

    answer_type = item.get("answer_type")
    tolerance = item.get("numeric_tolerance")
    valid_tolerance = tolerance is None or (
        isinstance(tolerance, (int, float)) and not isinstance(tolerance, bool)
    )

    if answer_type != "code" and requires_python_ast(item):
        return LLM_OPEN

    if answer_type == "code":
        if tolerance is not None:
            return UNSUPPORTED
        return LLM_OPEN

    if answer_type == "open":
        if is_implementation_item(item):
            return LLM_OPEN
        if answer is not None and is_short_answer(answer):
            if is_ordered_structured_result_item(item):
                return PYTHON_OPEN_SHORT
            if key_points and has_only_long_references(item):
                return LLM_OPEN
            return EMBEDDING_OPEN if key_points else PYTHON_OPEN_SHORT
        if key_points:
            return LLM_OPEN
        if tolerance is None:
            return LLM_OPEN
        return UNSUPPORTED

    if (
        answer_type == "exact"
        and tolerance is None
        and is_long_prose_exact(item)
    ):
        return LLM_EXACT_TEXT

    if key_points or not valid_tolerance:
        return UNSUPPORTED
    if answer_type == "numeric":
        return PYTHON_NUMERIC
    if answer_type == "exact":
        if tolerance is not None:
            return PYTHON_NUMERIC
        return PYTHON_EXACT
    return UNSUPPORTED
