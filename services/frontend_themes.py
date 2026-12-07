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


def stylesheet_path(theme, filename):
    """Return the static path for one stylesheet in the active theme."""
    prefix = "css" if theme == DEFAULT_THEME else f"css/{theme}"
    return f"{prefix}/{filename}"
