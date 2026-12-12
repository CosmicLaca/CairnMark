"""SQLite persistence for benchmark-creator form settings."""

import json

from config import PROJECT_ROOT
from models.sqlite_store import SQLiteStore


CREATE_BENCHMARK_DEFAULTS = {
    "temperature": 0.7,
    "top_p": 1.0,
    "top_k": 40,
    "min_p": 0.05,
    "similarity_cutoff": 0.8,
    "more_variants": False,
    "create_log": False,
    "use_lora": False,
    "tool_scope": [],
}
_NUMERIC_FIELDS = {
    "temperature": float,
    "top_p": float,
    "top_k": int,
    "min_p": float,
    "similarity_cutoff": float,
}

SETTINGS_SCHEMA = """
CREATE TABLE IF NOT EXISTS create_benchmark_settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    temperature REAL,
    top_p REAL,
    top_k INTEGER,
    min_p REAL,
    similarity_cutoff REAL NOT NULL DEFAULT 0.8,
    more_variants INTEGER NOT NULL DEFAULT 0,
    create_log INTEGER NOT NULL DEFAULT 0,
    use_lora INTEGER NOT NULL DEFAULT 0,
    tool_scope TEXT NOT NULL DEFAULT '[]',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
"""

SCHEMA = SETTINGS_SCHEMA + """
CREATE TABLE IF NOT EXISTS create_benchmark_topics (
    category TEXT PRIMARY KEY COLLATE NOCASE,
    topics_json TEXT NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
"""


def _remove_saved_seed_columns(connection):
    """Rebuild legacy creator settings without user-configurable seeds."""
    columns = {
        row[1]
        for row in connection.execute(
            "PRAGMA table_info(create_benchmark_settings)"
        )
    }
    if not {"seed", "randomize_seed"} & columns:
        return
    connection.execute(
        "ALTER TABLE create_benchmark_settings "
        "RENAME TO create_benchmark_settings_legacy"
    )
    connection.executescript(SETTINGS_SCHEMA)
    legacy_columns = {
        row[1]
        for row in connection.execute(
            "PRAGMA table_info(create_benchmark_settings_legacy)"
        )
    }
    use_lora = "use_lora" if "use_lora" in legacy_columns else "0"
    connection.execute(
        f"""
        INSERT INTO create_benchmark_settings (
            id, temperature, top_p, top_k, min_p, create_log, use_lora, updated_at
        )
        SELECT id, temperature, top_p, top_k, min_p, create_log, {use_lora}, updated_at
        FROM create_benchmark_settings_legacy
        """
    )
    connection.execute("DROP TABLE create_benchmark_settings_legacy")

STORE = SQLiteStore(
    "DATABASE_PATH",
    default_path=PROJECT_ROOT / "instance" / "cairnmark.db",
    schema=SCHEMA,
    migrate=_remove_saved_seed_columns,
)


class CreateBenchmarkSettingsRepository:
    """Read and replace the creator-only singleton configuration."""

    def __init__(self, store=STORE):
        self.store = store

    def _ensure_schema(self):
        self.store.execute(SETTINGS_SCHEMA)
        with self.store.transaction() as connection:
            _remove_saved_seed_columns(connection)
        columns = {
            row[1]
            for row in self.store.fetch("PRAGMA table_info(create_benchmark_settings)")
        }
        if "use_lora" not in columns:
            self.store.execute(
                "ALTER TABLE create_benchmark_settings ADD COLUMN use_lora INTEGER NOT NULL DEFAULT 0"
            )
        if "tool_scope" not in columns:
            self.store.execute(
                "ALTER TABLE create_benchmark_settings ADD COLUMN tool_scope TEXT NOT NULL DEFAULT '[]'"
            )
        if "more_variants" not in columns:
            self.store.execute(
                "ALTER TABLE create_benchmark_settings ADD COLUMN "
                "more_variants INTEGER NOT NULL DEFAULT 0"
            )
        if "similarity_cutoff" not in columns:
            self.store.execute(
                "ALTER TABLE create_benchmark_settings ADD COLUMN "
                "similarity_cutoff REAL NOT NULL DEFAULT 0.8"
            )

    def get(self):
        """Return saved creator settings or independent defaults."""
        if not self.store.path().exists():
            return dict(CREATE_BENCHMARK_DEFAULTS)
        self._ensure_schema()
        row = self.store.fetch(
            """
            SELECT temperature, top_p, top_k, min_p, similarity_cutoff,
                   more_variants, create_log, use_lora, tool_scope
            FROM create_benchmark_settings WHERE id = 1
            """,
            one=True,
        )
        if not row:
            defaults = dict(CREATE_BENCHMARK_DEFAULTS)
            defaults["tool_scope_saved"] = False
            return defaults
        tool_scope = []
        try:
            parsed = json.loads(row[8] or "[]")
            if isinstance(parsed, list):
                tool_scope = [str(item) for item in parsed if str(item).strip()]
        except (TypeError, json.JSONDecodeError):
            tool_scope = []
        return {
            "temperature": row[0],
            "top_p": row[1],
            "top_k": row[2],
            "min_p": row[3],
            "similarity_cutoff": row[4],
            "more_variants": bool(row[5]),
            "create_log": bool(row[6]),
            "use_lora": bool(row[7]),
            "tool_scope": tool_scope,
            "tool_scope_saved": True,
        }

    def save(self, values):
        """Validate and replace the creator-only settings row."""
        saved = {}
        for name, converter in _NUMERIC_FIELDS.items():
            value = values.get(name, CREATE_BENCHMARK_DEFAULTS[name])
            if isinstance(value, str):
                value = value.strip() or None
            try:
                saved[name] = None if value is None else converter(value)
            except (TypeError, ValueError) as error:
                label = name.replace("_", " ").title()
                raise ValueError(f"{label} is invalid.") from error
        saved["more_variants"] = bool(values.get("more_variants", False))
        saved["create_log"] = bool(values.get("create_log", False))
        saved["use_lora"] = bool(values.get("use_lora", False))
        tool_scope = values.get("tool_scope", [])
        if not isinstance(tool_scope, list):
            tool_scope = []
        saved["tool_scope"] = [str(item) for item in tool_scope if str(item).strip()]
        self._ensure_schema()
        self.store.execute(
            """
            INSERT INTO create_benchmark_settings (
                id, temperature, top_p, top_k, min_p, similarity_cutoff,
                more_variants, create_log, use_lora, tool_scope
            ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
                temperature = excluded.temperature,
                top_p = excluded.top_p,
                top_k = excluded.top_k,
                min_p = excluded.min_p,
                similarity_cutoff = excluded.similarity_cutoff,
                more_variants = excluded.more_variants,
                create_log = excluded.create_log,
                use_lora = excluded.use_lora,
                tool_scope = excluded.tool_scope,
                updated_at = CURRENT_TIMESTAMP
            """,
            (
                saved["temperature"], saved["top_p"], saved["top_k"],
                saved["min_p"], saved["similarity_cutoff"],
                int(saved["more_variants"]),
                int(saved["create_log"]), int(saved["use_lora"]),
                json.dumps(saved["tool_scope"]),
            ),
        )
        return saved


class CreateBenchmarkTopicsRepository:
    """Store the latest benchmark topic rows for each category."""

    def __init__(self, store=STORE):
        self.store = store

    def get(self, category):
        """Return saved topic rows for a category, if any."""
        row = self.store.fetch(
            """
            SELECT topics_json
            FROM create_benchmark_topics
            WHERE category = ? COLLATE NOCASE
            """,
            (category,),
            one=True,
        )
        if not row:
            return None
        topics = json.loads(row[0])
        return topics if isinstance(topics, list) else None

    def save(self, category, topics):
        """Insert or replace a category's ordered topic rows."""
        saved = [
            {
                "name": str(topic.get("name") or "").strip(),
                "pairs": str(topic.get("pairs") or "").strip(),
            }
            for topic in topics
        ]
        self.store.execute(
            """
            INSERT INTO create_benchmark_topics (category, topics_json)
            VALUES (?, ?)
            ON CONFLICT(category) DO UPDATE SET
                category = excluded.category,
                topics_json = excluded.topics_json,
                updated_at = CURRENT_TIMESTAMP
            """,
            (category, json.dumps(saved, ensure_ascii=False)),
        )
        return saved


CREATE_BENCHMARK_SETTINGS = CreateBenchmarkSettingsRepository()
CREATE_BENCHMARK_TOPICS = CreateBenchmarkTopicsRepository()
