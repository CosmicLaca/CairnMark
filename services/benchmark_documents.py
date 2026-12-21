"""Benchmark JSON storage and structure helpers.

Controllers own HTTP behavior; this module owns filesystem persistence and the
reusable rules for walking and grouping benchmark documents.
"""

import json
import os
import tempfile
from pathlib import Path

from flask import current_app

from services.benchmark_categories import UNCATEGORIZED


BENCHMARK_ITEMS_KEY = "benchmarks"
DIFFICULTY_LEVELS = ("Easy", "Normal", "Hard")
EDITABLE_BENCHMARK_ITEM_KEYS = {
    "response",
    "answer_type",
    "accepted_answers",
    "numeric_tolerance",
    "key_points",
    "review_status",
}
PROTECTED_BENCHMARK_ITEM_KEYS = {"request", "answers"}
REVIEW_STATUSES = {"Change recommended", "Review passed"}


class BenchmarkRepository:
    """Read and atomically update benchmark documents in the configured folder."""

    def __init__(self, directory=None):
        self._directory = Path(directory) if directory else None

    @property
    def directory(self):
        """Return the explicit or application-configured benchmark directory."""
        if self._directory is not None:
            return self._directory
        return Path(current_app.config["BENCHMARK_DIRECTORY"])

    @property
    def logs_directory(self):
        """Return the log directory stored beside benchmark documents."""
        return self.directory / "logs"

    def list_files(self):
        """Return JSON filenames in stable, case-insensitive display order."""
        if not self.directory.is_dir():
            return []
        return sorted(
            (
                path.name
                for path in self.directory.iterdir()
                if path.is_file() and path.suffix.lower() == ".json"
            ),
            key=str.casefold,
        )

    def contains(self, filename):
        """Return whether *filename* names a listed benchmark document."""
        return filename in self.list_files()

    def load(self, filename):
        """Load one JSON document after validating its filename."""
        if not self.contains(filename):
            raise FileNotFoundError(filename)
        with (self.directory / filename).open(encoding="utf-8") as document:
            return json.load(document)

    def modified_at(self, filename):
        """Return the modification timestamp of a listed benchmark file."""
        if not self.contains(filename):
            raise FileNotFoundError(filename)
        return (self.directory / filename).stat().st_mtime

    def save(self, filename, content):
        """Atomically replace one existing benchmark JSON document."""
        if not self.contains(filename):
            raise FileNotFoundError(filename)
        self._atomic_write(
            self.directory / filename,
            json.dumps(content, indent=2, ensure_ascii=False),
        )

    def _get_benchmark_item(self, content, topic_index, request_index):
        """Return the mutable benchmark item for validated indices."""
        if not isinstance(content, list):
            raise ValueError("Unsupported benchmark structure.")
        if topic_index < 0 or topic_index >= len(content):
            raise ValueError("Topic index out of range.")
        section = content[topic_index]
        if not isinstance(section, dict) or not section:
            raise ValueError("Invalid topic section.")
        section_content = section[next(iter(section))]
        items = (
            section_content.get(BENCHMARK_ITEMS_KEY, [])
            if isinstance(section_content, dict)
            else []
        )
        if request_index < 0 or request_index >= len(items):
            raise ValueError("Request index out of range.")
        item = items[request_index]
        if not isinstance(item, dict):
            raise ValueError("Invalid request entry.")
        return item

    def update_response(self, filename, topic_index, request_index, response):
        """Validate and atomically update one expected response value."""
        content = self.load(filename)
        item = self._get_benchmark_item(content, topic_index, request_index)
        item["response"] = response
        self.save(filename, content)

    def update_item(self, filename, topic_index, request_index, updates):
        """Validate and atomically update editable metadata fields for one item."""
        if not isinstance(updates, dict) or not updates:
            raise ValueError("No updates provided.")
        unknown = set(updates) - EDITABLE_BENCHMARK_ITEM_KEYS
        if unknown:
            names = ", ".join(sorted(unknown))
            raise ValueError(f"Unsupported field(s): {names}.")
        protected = set(updates) & PROTECTED_BENCHMARK_ITEM_KEYS
        if protected:
            names = ", ".join(sorted(protected))
            raise ValueError(f"Protected field(s): {names}.")

        normalized = {}
        for key, value in updates.items():
            if key == "response":
                if not isinstance(value, str):
                    raise ValueError("response must be a string.")
                normalized[key] = value
            elif key == "answer_type":
                if not isinstance(value, str) or not value.strip():
                    raise ValueError("answer_type must be a non-empty string.")
                normalized[key] = value.strip()
            elif key in {"accepted_answers", "key_points"}:
                if not isinstance(value, list) or not all(
                    isinstance(entry, str) for entry in value
                ):
                    raise ValueError(f"{key} must be a list of strings.")
                normalized[key] = [entry.strip() for entry in value if entry.strip()]
            elif key == "numeric_tolerance":
                if value is not None and not isinstance(value, (int, float)):
                    raise ValueError("numeric_tolerance must be a number or null.")
                if isinstance(value, bool):
                    raise ValueError("numeric_tolerance must be a number or null.")
                normalized[key] = value
            elif key == "review_status":
                if value not in REVIEW_STATUSES:
                    raise ValueError("review_status is invalid.")
                normalized[key] = value
            else:
                normalized[key] = value

        content = self.load(filename)
        item = self._get_benchmark_item(content, topic_index, request_index)
        item.update(normalized)
        self.save(filename, content)

    def create(self, filename, content):
        """Atomically create a new benchmark JSON document."""
        self.save_progress(filename, content)

    def save_progress(self, filename, content):
        """Atomically create or replace an in-progress benchmark document."""
        self.directory.mkdir(parents=True, exist_ok=True)
        self._atomic_write(
            self.directory / filename,
            json.dumps(content, indent=2, ensure_ascii=False),
        )

    def delete(self, filename):
        """Permanently delete one listed benchmark JSON document."""
        if not self.contains(filename):
            raise FileNotFoundError(filename)
        (self.directory / filename).unlink()

    def remove_answers(self, filename):
        """Remove all stored answers from every benchmark item in one document."""
        content = self.load(filename)
        for _topic, item in iter_benchmark_items(content):
            if "answers" in item:
                del item["answers"]
        self.save(filename, content)
        return content

    def remove_scores(self, filename):
        """Remove evaluation score fields from every stored answer."""
        content = self.load(filename)
        for _topic, item in iter_benchmark_items(content):
            answers = item.get("answers")
            if not isinstance(answers, list):
                continue
            for answer in answers:
                if not isinstance(answer, dict):
                    continue
                for key in ("score", "evaluation_status", "scoring_method"):
                    answer.pop(key, None)
        self.save(filename, content)
        return content

    def recent_questions(self, filename, answer_type, limit=5):
        """Return recent questions of one type from a progressive document."""
        questions = [
            item.get("request", "")
            for item in self.recent_items(filename, answer_type, limit)
        ]
        return [
            str(question) for question in questions if str(question).strip()
        ]

    def recent_items(self, filename, answer_type, limit=5):
        """Return recent complete items of one answer type."""
        if not self.contains(filename):
            return []
        items = [
            item
            for _topic, item in iter_benchmark_items(self.load(filename))
            if item.get("answer_type") == answer_type
        ]
        return items[-max(1, int(limit)):]

    def save_log(self, filename, content):
        """Atomically write a Markdown log for a benchmark filename."""
        self.logs_directory.mkdir(parents=True, exist_ok=True)
        self._atomic_write(self.logs_directory / filename, content)

    def save_json_log(self, filename, content):
        """Atomically write a structured JSON generation log."""
        self.logs_directory.mkdir(parents=True, exist_ok=True)
        self._atomic_write(
            self.logs_directory / filename,
            json.dumps(content, indent=2, ensure_ascii=False),
        )

    def save_current_json_log(
        self, filename, content, historical_prefix
    ):
        """Replace one current JSON log and remove its older run files."""
        self.save_json_log(filename, content)
        for path in self.logs_directory.iterdir():
            if (
                path.is_file()
                and path.name != filename
                and path.name.startswith(historical_prefix)
                and path.suffix.lower() == ".json"
            ):
                path.unlink()

    def unique_filename(self, stem, suffix=".json"):
        """Return a filename that does not exist in the benchmark directory."""
        candidate = f"{stem}{suffix}"
        counter = 1
        while (self.directory / candidate).exists():
            candidate = f"{stem}-{counter}{suffix}"
            counter += 1
        return candidate

    @staticmethod
    def _atomic_write(target, content):
        """Write UTF-8 text beside *target*, then replace it in one operation."""
        target.parent.mkdir(parents=True, exist_ok=True)
        newline = "\n"
        if target.exists():
            with target.open("rb") as existing:
                if b"\r\n" in existing.read(8192):
                    newline = "\r\n"
        temporary_name = None
        try:
            with tempfile.NamedTemporaryFile(
                mode="w",
                encoding="utf-8",
                newline=newline,
                dir=target.parent,
                prefix=f".{target.name}.",
                suffix=".tmp",
                delete=False,
            ) as temporary:
                temporary_name = temporary.name
                temporary.write(content)
                temporary.flush()
                os.fsync(temporary.fileno())
            os.replace(temporary_name, target)
        except Exception:
            if temporary_name:
                Path(temporary_name).unlink(missing_ok=True)
            raise


def iter_benchmark_items(content):
    """Yield ``(topic, item)`` pairs from a supported benchmark document."""
    if not isinstance(content, list):
        return
    for section in content:
        if not isinstance(section, dict):
            continue
        for topic, section_content in section.items():
            items = (
                section_content.get(BENCHMARK_ITEMS_KEY, [])
                if isinstance(section_content, dict)
                else []
            )
            if not isinstance(items, list):
                continue
            for item in items:
                if isinstance(item, dict):
                    yield topic, item


def summarize_benchmark_topics(content):
    """Return ordered main-topic counts and the total benchmark item count."""
    counts = {}
    if isinstance(content, list):
        for section in content:
            if not isinstance(section, dict):
                continue
            for topic, section_content in section.items():
                topic_name = str(topic)
                counts.setdefault(topic_name, 0)
                items = (
                    section_content.get(BENCHMARK_ITEMS_KEY, [])
                    if isinstance(section_content, dict)
                    else []
                )
                if isinstance(items, list):
                    counts[topic_name] += sum(
                        isinstance(item, dict) for item in items
                    )
    topics = [
        {"name": topic, "count": count}
        for topic, count in counts.items()
    ]
    return {"topics": topics, "total": sum(counts.values())}


def read_prompt_template(filename):
    """Read one configured prompt template, returning empty text on failure."""
    path = Path(current_app.config["SYSTEM_PROMPT_DIRECTORY"]) / filename
    try:
        return path.read_text(encoding="utf-8")
    except OSError:
        current_app.logger.warning("Could not read system prompt %s", path)
        return ""


def build_benchmark_log(filename, content, system_prompt=""):
    """Build a readable Markdown run log from a benchmark document."""
    lines = [f"# Benchmark Log: {filename}", ""]
    if not isinstance(content, list):
        return "\n".join(lines)
    for section in content:
        if not isinstance(section, dict):
            continue
        for subcategory, section_content in section.items():
            lines.extend((f"## {subcategory}", ""))
            items = (
                section_content.get(BENCHMARK_ITEMS_KEY, [])
                if isinstance(section_content, dict)
                else []
            )
            for index, item in enumerate(items, start=1):
                if not isinstance(item, dict):
                    continue
                lines.extend(
                    (f"### Request {index}", "", item.get("request", ""), "")
                )
                lines.extend(
                    (
                        "**System prompt:**",
                        "",
                        (system_prompt or "").replace(
                            "{{subcategory}}", subcategory
                        ),
                        "",
                    )
                )
                answers = item.get("answers") or []
                if answers:
                    for answer in answers:
                        if not isinstance(answer, dict):
                            continue
                        response_time = answer.get(
                            "response_time", answer.get("reponse_time", "")
                        )
                        lines.extend(
                            (
                                f"**Model:** {answer.get('model_name', '')}",
                                "",
                                "**Model response:** "
                                f"{answer.get('model_answer', '')}",
                                "",
                                f"**Response time:** {response_time}s",
                                "",
                            )
                        )
                else:
                    lines.extend(("_No model response recorded._", ""))
                lines.extend(("---", ""))
    return "\n".join(lines)


def benchmark_progress_state(content):
    """Classify benchmark progress from the first benchmark item only."""
    first = None
    for _topic, item in iter_benchmark_items(content):
        first = item
        break
    if first is None:
        return "created"
    answers = first.get("answers")
    if not isinstance(answers, list):
        return "created"
    if any(isinstance(answer, dict) and "score" in answer for answer in answers):
        return "scored"
    return "answered"


def has_model_answers(content):
    """Return whether a document contains at least one usable model answer."""
    for _topic, item in iter_benchmark_items(content):
        answers = item.get("answers")
        if not isinstance(answers, list):
            continue
        if any(
            isinstance(answer, dict)
            and answer.get("model_answer")
            and answer.get("model_name")
            for answer in answers
        ):
            return True
    return False


def has_evaluation_scores(content):
    """Return whether any model answer contains an evaluation score key."""
    for _topic, item in iter_benchmark_items(content):
        answers = item.get("answers")
        if not isinstance(answers, list):
            continue
        if any(
            isinstance(answer, dict) and "score" in answer
            for answer in answers
        ):
            return True
    return False


def group_benchmarks(filenames, metadata, topic_summaries=None):
    """Build the category and difficulty groups consumed by page templates."""
    topic_summaries = topic_summaries or {}
    grouped = {}
    for filename in filenames:
        file_metadata = metadata.get(filename)
        topic_summary = topic_summaries.get(filename, {})
        category = (
            file_metadata.get("category", UNCATEGORIZED)
            if file_metadata
            else UNCATEGORIZED
        )
        grouped.setdefault(category, []).append(
            {
                "name": filename,
                "metadata": file_metadata,
                "difficulty": (
                    file_metadata.get("difficulty", "Normal")
                    if file_metadata
                    else "Normal"
                ),
                "topics": topic_summary.get("topics", []),
                "item_count": topic_summary.get("total", 0),
            }
        )

    groups = []
    for name in sorted(
        grouped,
        key=lambda category: (
            category == UNCATEGORIZED,
            category.casefold(),
        ),
    ):
        files = grouped[name]
        available = {file_data["difficulty"] for file_data in files}
        groups.append(
            {
                "name": name,
                "files": files,
                "difficulties": [
                    level for level in DIFFICULTY_LEVELS if level in available
                ],
            }
        )
    return groups
