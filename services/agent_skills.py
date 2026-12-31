"""Discovery and loading helpers for local Agent Skills packages."""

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


def _load_skill(folder: Path) -> tuple[str, str]:
    """Return (skill_name, body) from a SKILL.md file."""
    text = (folder / "SKILL.md").read_text(encoding="utf-8-sig")
    parts = text.split("---", 2)
    if len(parts) < 3:
        return folder.name, text.strip()
    front = parts[1]
    body = parts[2].strip()
    name = folder.name
    for line in front.splitlines():
        stripped = line.strip()
        if stripped.lower().startswith("name:"):
            value = stripped.split(":", 1)[1].strip().strip("\"").strip("'")
            if value:
                name = value
            break
    return name, body


def build_skill_prompt(
    selected_names: list[str] | tuple[str, ...] | None,
    *,
    skills_dir: Path = SKILLS_DIR,
) -> str:
    """Build skill blocks for selected skill directory names."""
    if not isinstance(selected_names, (list, tuple)):
        return ""
    blocks: list[str] = []
    seen: set[str] = set()
    for raw in selected_names:
        if not isinstance(raw, str):
            continue
        name = raw.strip()
        if not name or name in seen:
            continue
        seen.add(name)
        folder = (skills_dir / name).resolve()
        root = skills_dir.resolve()
        if root not in folder.parents and folder != root:
            continue
        if folder.parent != root or not folder.is_dir():
            continue
        skill_file = folder / "SKILL.md"
        if not skill_file.is_file():
            continue
        try:
            skill_name, body = _load_skill(folder)
        except OSError:
            continue
        if not body:
            continue
        blocks.append(f'<skill name="{skill_name}">\n{body}\n</skill>')
    return "\n\n".join(blocks)
