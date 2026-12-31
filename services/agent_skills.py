"""Discovery helpers for local Agent Skills packages."""

from __future__ import annotations

from pathlib import Path

from config import PROJECT_ROOT

SKILLS_DIR = PROJECT_ROOT / "Skills-ClairnMark"


def list_skill_names(skills_dir: Path = SKILLS_DIR) -> list[str]:
    """Return available skill directory names in stable sorted order."""
    if not skills_dir.exists() or not skills_dir.is_dir():
        return []
    names = []
    for entry in skills_dir.iterdir():
        if not entry.is_dir():
            continue
        names.append(entry.name)
    return sorted(names, key=str.casefold)
