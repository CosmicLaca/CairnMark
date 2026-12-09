"""Assign benchmark items to one mutually exclusive evaluation branch."""

import re

PYTHON_EXACT = "python_exact"
PYTHON_NUMERIC = "python_numeric"
LLM_OPEN = "llm_open"
LLM_EXACT_TEXT = "llm_exact_text"
EMBEDDING_OPEN = "embedding_open"
DEFERRED_EMBEDDING = EMBEDDING_OPEN
UNSUPPORTED = "unsupported"


def _is_long_prose_exact(item):
    """Return whether an exact item is really a prose-equivalence problem."""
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


def evaluation_branch(item):
    """Return the single evaluation branch assigned to a benchmark item."""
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

    if answer_type == "open":
        if key_points:
            return EMBEDDING_OPEN
        if tolerance is None:
            return LLM_OPEN
        return UNSUPPORTED

    if key_points or not valid_tolerance:
        return UNSUPPORTED
    if answer_type == "numeric":
        return PYTHON_NUMERIC
    if answer_type == "exact":
        if tolerance is not None:
            return PYTHON_NUMERIC
        if _is_long_prose_exact(item):
            return LLM_EXACT_TEXT
        return PYTHON_EXACT
    return UNSUPPORTED
