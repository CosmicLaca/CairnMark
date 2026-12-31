"""Discovery and loading helpers for local Agent Skills packages."""

from __future__ import annotations

from pathlib import Path

from config import PROJECT_ROOT

SKILLS_DIR = PROJECT_ROOT / "Skills-ClairnMark"
USER_SKILLS_DIR = PROJECT_ROOT / "Skills"


def _read_skill_description(folder: Path) -> str:
    """Return the description from SKILL.md frontmatter when available."""
    skill_file = folder / "SKILL.md"
    if not skill_file.is_file():
        return ""
    try:
        text = skill_file.read_text(encoding="utf-8-sig")
    except OSError:
        return ""
    parts = text.split("---", 2)
    if len(parts) < 3:
        return ""
    lines = parts[1].splitlines()
    for index, line in enumerate(lines):
        stripped = line.strip()
        if not stripped.lower().startswith("description:"):
            continue
        value = stripped.split(":", 1)[1].strip()
        if value in {"|", ">", "|-", ">-", "|+", ">+"}:
            collected: list[str] = []
            for next_line in lines[index + 1:]:
                if next_line.startswith((" ", "\t")):
                    collected.append(next_line.strip())
                    continue
                if not next_line.strip():
                    if collected:
                        collected.append("")
                    continue
                break
            return " ".join(part for part in collected if part).strip()
        return value.strip('"').strip("'")
    return ""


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


def list_skills(skills_dir: Path = SKILLS_DIR) -> list[dict[str, str]]:
    """Return available skills with names and descriptions."""
    if not skills_dir.exists() or not skills_dir.is_dir():
        return []
    items: list[dict[str, str]] = []
    for entry in skills_dir.iterdir():
        if not entry.is_dir():
            continue
        items.append(
            {
                "name": entry.name,
                "description": _read_skill_description(entry),
            }
        )
    items.sort(key=lambda item: str(item.get("name", "")).casefold())
    return items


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


def _normalized_names(selected_names: list[str] | tuple[str, ...] | None) -> list[str]:
    if not isinstance(selected_names, (list, tuple)):
        return []
    names = []
    seen: set[str] = set()
    for raw in selected_names:
        if not isinstance(raw, str):
            continue
        name = raw.strip()
        if not name or name in seen:
            continue
        seen.add(name)
        names.append(name)
    return names


def _skill_block(skills_dir: Path, name: str) -> str:
    folder = (skills_dir / name).resolve()
    root = skills_dir.resolve()
    if root not in folder.parents and folder != root:
        return ""
    if folder.parent != root or not folder.is_dir():
        return ""
    skill_file = folder / "SKILL.md"
    if not skill_file.is_file():
        return ""
    try:
        skill_name, body = _load_skill(folder)
    except OSError:
        return ""
    if not body:
        return ""
    return f'<skill name="{skill_name}">\n{body}\n</skill>'


def build_skill_prompt(
    selected_names: list[str] | tuple[str, ...] | None,
    *,
    skills_dir: Path = SKILLS_DIR,
) -> str:
    """Build skill blocks for selected skill directory names."""
    blocks: list[str] = []
    for name in _normalized_names(selected_names):
        block = _skill_block(skills_dir, name)
        if block:
            blocks.append(block)
    return "\n\n".join(blocks)


def build_skill_prompts(
    *,
    app_skill_names: list[str] | tuple[str, ...] | None = None,
    user_skill_names: list[str] | tuple[str, ...] | None = None,
    app_dir: Path = SKILLS_DIR,
    user_dir: Path = USER_SKILLS_DIR,
) -> str:
    """Build skill blocks from app and user skill selections."""
    blocks: list[str] = []
    for name in _normalized_names(app_skill_names):
        block = _skill_block(app_dir, name)
        if block:
            blocks.append(block)
    for name in _normalized_names(user_skill_names):
        block = _skill_block(user_dir, name)
        if block:
            blocks.append(block)
    return "\n\n".join(blocks)
