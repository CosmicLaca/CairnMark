"""Front-end theme catalog and stylesheet path resolution."""

DEFAULT_THEME = "default"
THEMES = (
    {"value": DEFAULT_THEME, "label": "Default"},
    {"value": "minimalist", "label": "Minimalist"},
    {"value": "modern", "label": "Modern"},
)
THEME_VALUES = frozenset(theme["value"] for theme in THEMES)


def resolve_theme(value):
    """Return an allowlisted theme value or the default theme."""
    normalized = str(value or "").strip().lower()
    return normalized if normalized in THEME_VALUES else DEFAULT_THEME
