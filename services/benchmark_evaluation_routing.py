"""Assign benchmark items to one mutually exclusive evaluation branch."""

PYTHON_EXACT = "python_exact"
PYTHON_NUMERIC = "python_numeric"
LLM_OPEN = "llm_open"
DEFERRED_EMBEDDING = "deferred_embedding"
UNSUPPORTED = "unsupported"


def evaluation_branch(item):
    """Return the single evaluation branch assigned to a benchmark item."""
    if not isinstance(item, dict):
        return UNSUPPORTED
    key_points = item.get("key_points")
    if not isinstance(key_points, list):
        return UNSUPPORTED

    answer_type = item.get("answer_type")
    tolerance = item.get("numeric_tolerance")
    valid_tolerance = (
        tolerance is None
        or (
            isinstance(tolerance, (int, float))
            and not isinstance(tolerance, bool)
        )
    )

    if answer_type == "open":
        if key_points:
            return DEFERRED_EMBEDDING
        if tolerance is None:
            return LLM_OPEN
        return UNSUPPORTED

    if key_points or not valid_tolerance:
        return UNSUPPORTED
    if answer_type == "numeric":
        return PYTHON_NUMERIC
    if answer_type == "exact":
        return PYTHON_EXACT if tolerance is None else PYTHON_NUMERIC
    return UNSUPPORTED
