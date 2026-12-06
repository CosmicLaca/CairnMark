"""SQLite persistence for Auto review settings on the run-benchmark page."""

import json

from config import PROJECT_ROOT
from models.sqlite_store import SQLiteStore


AUTO_REVIEW_DEFAULTS = {
    "model": "",
    "system_prompt": "",
    "generation_params": {},
    "use_lora": False,
}

SCHEMA = """
CREATE TABLE IF NOT EXISTS auto_review_settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    model TEXT NOT NULL DEFAULT '',
    system_prompt TEXT NOT NULL DEFAULT '',
    generation_params TEXT NOT NULL DEFAULT '{}',
    use_lora INTEGER NOT NULL DEFAULT 0,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
"""

STORE = SQLiteStore(
    "DATABASE_PATH",
    default_path=PROJECT_ROOT / "instance" / "cairnmark.db",
    schema=SCHEMA,
)


class AutoReviewSettingsRepository:
    """Read and replace the singleton Auto review configuration."""

    def __init__(self, store=STORE):
        self.store = store

    def _ensure_schema(self):
        """Add missing columns for older local databases."""
        self.store.execute(SCHEMA)
        columns = {
            row[1]
            for row in self.store.fetch("PRAGMA table_info(auto_review_settings)")
        }
        if "system_prompt" not in columns:
            self.store.execute(
                "ALTER TABLE auto_review_settings ADD COLUMN system_prompt TEXT NOT NULL DEFAULT ''"
            )
        if "generation_params" not in columns:
            self.store.execute(
                "ALTER TABLE auto_review_settings ADD COLUMN generation_params TEXT NOT NULL DEFAULT '{}'"
            )
        if "use_lora" not in columns:
            self.store.execute(
                "ALTER TABLE auto_review_settings ADD COLUMN use_lora INTEGER NOT NULL DEFAULT 0"
            )
        if "prompt" in columns and "system_prompt" in columns:
            self.store.execute(
                """
                UPDATE auto_review_settings
                SET system_prompt = COALESCE(NULLIF(system_prompt, ''), prompt, '')
                WHERE id = 1
                """
            )

    def get(self):
        """Return saved Auto review settings or defaults."""
        if not self.store.path().exists():
            return dict(AUTO_REVIEW_DEFAULTS)
        self._ensure_schema()
        row = self.store.fetch(
            """
            SELECT model, system_prompt, generation_params, use_lora
            FROM auto_review_settings WHERE id = 1
            """,
            one=True,
        )
        if not row:
            return dict(AUTO_REVIEW_DEFAULTS)
        generation_params = {}
        raw_params = row[2] or "{}"
        try:
            parsed = json.loads(raw_params)
            if isinstance(parsed, dict):
                generation_params = parsed
        except json.JSONDecodeError:
            generation_params = {}
        return {
            "model": row[0] or "",
            "system_prompt": row[1] or "",
            "generation_params": generation_params,
            "use_lora": bool(row[3]),
        }

    def save(self, values):
        """Validate and replace the Auto review settings row."""
        model = values.get("model", "")
        system_prompt = values.get("system_prompt", "")
        generation_params = values.get("generation_params", None)
        use_lora = values.get("use_lora", None)
        if not isinstance(model, str):
            raise ValueError("Review model is invalid.")
        if not isinstance(system_prompt, str):
            raise ValueError("Auto review system prompt is invalid.")
        self._ensure_schema()
        existing = self.get()
        if generation_params is None:
            generation_params = existing.get("generation_params", {})
        if not isinstance(generation_params, dict):
            raise ValueError("generation_params must be an object.")
        if use_lora is None:
            use_lora = bool(existing.get("use_lora", False))
        if not isinstance(use_lora, bool):
            raise ValueError("use_lora must be a boolean.")
        saved = {
            "model": model.strip(),
            "system_prompt": system_prompt,
            "generation_params": generation_params,
            "use_lora": use_lora,
        }
        self.store.execute(
            """
            INSERT INTO auto_review_settings (id, model, system_prompt, generation_params, use_lora)
            VALUES (1, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
                model = excluded.model,
                system_prompt = excluded.system_prompt,
                generation_params = excluded.generation_params,
                use_lora = excluded.use_lora,
                updated_at = CURRENT_TIMESTAMP
            """,
            (
                saved["model"],
                saved["system_prompt"],
                json.dumps(saved["generation_params"]),
                1 if saved["use_lora"] else 0,
            ),
        )
        return saved

    def reset_system_prompt(self):
        """Clear saved system prompt so the external default is used."""
        self._ensure_schema()
        existing = self.get()
        self.store.execute(
            """
            INSERT INTO auto_review_settings (id, model, system_prompt, generation_params, use_lora)
            VALUES (1, ?, '', ?, ?)
            ON CONFLICT(id) DO UPDATE SET
                system_prompt = '',
                updated_at = CURRENT_TIMESTAMP
            """,
            (
                existing.get("model", ""),
                json.dumps(existing.get("generation_params", {}) or {}),
                1 if bool(existing.get("use_lora", False)) else 0,
            ),
        )
        return self.get()


AUTO_REVIEW_SETTINGS = AutoReviewSettingsRepository()
