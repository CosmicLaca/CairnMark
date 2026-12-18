"""SQLite persistence for benchmark-evaluation setup settings."""

from config import PROJECT_ROOT
from models.sqlite_store import SQLiteStore


EVALUATE_BENCHMARK_DEFAULTS = {
    "model": "",
    "embedding_model": "",
    "system_prompt": "",
    "user_prompt": "",
    "temperature": 0.0,
    "top_p": 1.0,
    "top_k": 40,
    "seed": 4294967295,
    "min_p": 0.05,
    "randomize_seed": False,
    "create_log": False,
    "use_lora": False,
    "tool_scope": [],
    "tool_scope_saved": False,
}
_NUMERIC_FIELDS = {
    "temperature": float,
    "top_p": float,
    "top_k": int,
    "seed": int,
    "min_p": float,
}

SCHEMA = """
CREATE TABLE IF NOT EXISTS evaluate_benchmark_settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    model TEXT NOT NULL DEFAULT '',
    embedding_model TEXT NOT NULL DEFAULT '',
    system_prompt TEXT NOT NULL DEFAULT '',
    user_prompt TEXT NOT NULL DEFAULT '',
    temperature REAL,
    top_p REAL,
    top_k INTEGER,
    seed INTEGER,
    min_p REAL,
    randomize_seed INTEGER NOT NULL DEFAULT 0,
    create_log INTEGER NOT NULL DEFAULT 0,
    use_lora INTEGER NOT NULL DEFAULT 0,
    tool_scope TEXT NOT NULL DEFAULT '[]',
    tool_scope_saved INTEGER NOT NULL DEFAULT 0,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
"""

STORE = SQLiteStore(
    "DATABASE_PATH",
    default_path=PROJECT_ROOT / "instance" / "cairnmark.db",
    schema=SCHEMA,
    columns={
        "evaluate_benchmark_settings": {
            "embedding_model": "TEXT NOT NULL DEFAULT ''",
            "use_lora": "INTEGER NOT NULL DEFAULT 0",
            "tool_scope": "TEXT NOT NULL DEFAULT '[]'",
            "tool_scope_saved": "INTEGER NOT NULL DEFAULT 0",
        },
    },
)


class EvaluateBenchmarkSettingsRepository:
    """Read and replace the evaluation-only singleton configuration."""

    def __init__(self, store=STORE):
        self.store = store

    def get(self):
        """Return saved evaluation settings or independent defaults."""
        if not self.store.path().exists():
            return dict(EVALUATE_BENCHMARK_DEFAULTS)
        row = self.store.fetch(
            """
            SELECT model, embedding_model, system_prompt, user_prompt,
                   temperature, top_p, top_k, seed, min_p,
                   randomize_seed, create_log, use_lora, tool_scope, tool_scope_saved
            FROM evaluate_benchmark_settings WHERE id = 1
            """,
            one=True,
        )
        if not row:
            return dict(EVALUATE_BENCHMARK_DEFAULTS)
        import json
        try:
            tool_scope = json.loads(row[12] or "[]")
            if not isinstance(tool_scope, list):
                tool_scope = []
        except Exception:
            tool_scope = []
        return {
            "model": row[0] or "",
            "embedding_model": row[1] or "",
            "system_prompt": row[2] or "",
            "user_prompt": row[3] or "",
            "temperature": row[4],
            "top_p": row[5],
            "top_k": row[6],
            "seed": row[7],
            "min_p": row[8],
            "randomize_seed": bool(row[9]),
            "create_log": bool(row[10]),
            "use_lora": bool(row[11]),
            "tool_scope": [str(v) for v in tool_scope],
            "tool_scope_saved": bool(row[13]),
        }

    def save(self, values):
        """Validate and replace the evaluation-only settings row."""
        saved = {}
        for name, converter in _NUMERIC_FIELDS.items():
            value = values.get(name, EVALUATE_BENCHMARK_DEFAULTS[name])
            if isinstance(value, str):
                value = value.strip() or None
            try:
                saved[name] = None if value is None else converter(value)
            except (TypeError, ValueError) as error:
                label = name.replace("_", " ").title()
                raise ValueError(f"{label} is invalid.") from error

        for name in (
            "model",
            "embedding_model",
            "system_prompt",
            "user_prompt",
        ):
            value = values.get(name, "")
            if not isinstance(value, str):
                raise ValueError(f"{name.replace('_', ' ').title()} is invalid.")
            saved[name] = (
                value.strip()
                if name in {"model", "embedding_model"}
                else value
            )

        saved["randomize_seed"] = bool(values.get("randomize_seed", False))
        saved["create_log"] = bool(values.get("create_log", False))
        saved["use_lora"] = bool(values.get("use_lora", False))
        raw_tool_scope = values.get("tool_scope", [])
        if isinstance(raw_tool_scope, list):
            saved["tool_scope"] = [str(v) for v in raw_tool_scope if str(v).strip()]
        else:
            saved["tool_scope"] = []
        saved["tool_scope_saved"] = bool(values.get("tool_scope_saved", False)) or bool(saved["tool_scope"]) or ("tool_scope" in values)
        import json
        self.store.execute(
            """
            INSERT INTO evaluate_benchmark_settings (
                id, model, embedding_model, system_prompt, user_prompt,
                temperature, top_p, top_k, seed, min_p, randomize_seed,
                create_log, use_lora, tool_scope, tool_scope_saved
            ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
                model = excluded.model,
                embedding_model = excluded.embedding_model,
                system_prompt = excluded.system_prompt,
                user_prompt = excluded.user_prompt,
                temperature = excluded.temperature,
                top_p = excluded.top_p,
                top_k = excluded.top_k,
                seed = excluded.seed,
                min_p = excluded.min_p,
                randomize_seed = excluded.randomize_seed,
                create_log = excluded.create_log,
                use_lora = excluded.use_lora,
                tool_scope = excluded.tool_scope,
                tool_scope_saved = excluded.tool_scope_saved,
                create_log = excluded.create_log,
                updated_at = CURRENT_TIMESTAMP
            """,
            (
                saved["model"],
                saved["embedding_model"],
                saved["system_prompt"],
                saved["user_prompt"],
                saved["temperature"],
                saved["top_p"],
                saved["top_k"],
                saved["seed"],
                saved["min_p"],
                int(saved["randomize_seed"]),
                int(saved["create_log"]),
                int(saved["use_lora"]),
                json.dumps(saved["tool_scope"]),
                int(saved["tool_scope_saved"]),
            ),
        )
        return saved


EVALUATE_BENCHMARK_SETTINGS = EvaluateBenchmarkSettingsRepository()
