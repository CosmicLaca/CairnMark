"""SQLite persistence for benchmark-run generation settings."""

from config import PROJECT_ROOT
from models.sqlite_store import SQLiteStore


RUN_BENCHMARK_DEFAULTS = {
    "temperature": 0.7,
    "top_p": 1.0,
    "top_k": 40,
    "seed": 4294967295,
    "min_p": 0.05,
    "randomize_seed": False,
    "create_log": False,
    "model": "",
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
CREATE TABLE IF NOT EXISTS run_benchmark_settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    temperature REAL,
    top_p REAL,
    top_k INTEGER,
    seed INTEGER,
    min_p REAL,
    randomize_seed INTEGER NOT NULL DEFAULT 0,
    create_log INTEGER NOT NULL DEFAULT 0,
    model TEXT NOT NULL DEFAULT '',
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
        "run_benchmark_settings": {
            "model": "TEXT NOT NULL DEFAULT ''",
            "use_lora": "INTEGER NOT NULL DEFAULT 0",
            "tool_scope": "TEXT NOT NULL DEFAULT '[]'",
            "tool_scope_saved": "INTEGER NOT NULL DEFAULT 0",
        }
    },
)


class RunBenchmarkSettingsRepository:
    """Read and replace the run-page-only singleton configuration."""

    def __init__(self, store=STORE):
        self.store = store

    def get(self):
        """Return saved run settings or independent defaults."""
        if not self.store.path().exists():
            return dict(RUN_BENCHMARK_DEFAULTS)
        row = self.store.fetch(
            """
            SELECT temperature, top_p, top_k, seed, min_p,
                   randomize_seed, create_log, model,
                   use_lora, tool_scope, tool_scope_saved
            FROM run_benchmark_settings WHERE id = 1
            """,
            one=True,
        )
        if not row:
            return dict(RUN_BENCHMARK_DEFAULTS)
        import json
        try:
            tool_scope = json.loads(row[9] or "[]")
            if not isinstance(tool_scope, list):
                tool_scope = []
        except Exception:
            tool_scope = []
        return {
            "temperature": row[0],
            "top_p": row[1],
            "top_k": row[2],
            "seed": row[3],
            "min_p": row[4],
            "randomize_seed": bool(row[5]),
            "create_log": bool(row[6]),
            "model": str(row[7] or ""),
            "use_lora": bool(row[8]),
            "tool_scope": [str(v) for v in tool_scope],
            "tool_scope_saved": bool(row[10]),
        }

    def save(self, values):
        """Validate and replace the run-page-only settings row."""
        saved = {}
        for name, converter in _NUMERIC_FIELDS.items():
            value = values.get(name, RUN_BENCHMARK_DEFAULTS[name])
            if isinstance(value, str):
                value = value.strip() or None
            try:
                saved[name] = None if value is None else converter(value)
            except (TypeError, ValueError) as error:
                label = name.replace("_", " ").title()
                raise ValueError(f"{label} is invalid.") from error
        saved["randomize_seed"] = bool(values.get("randomize_seed", False))
        saved["create_log"] = bool(values.get("create_log", False))
        saved["model"] = str(values.get("model") or "").strip()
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
            INSERT INTO run_benchmark_settings (
                id, temperature, top_p, top_k, seed, min_p,
                randomize_seed, create_log, model, use_lora, tool_scope, tool_scope_saved
            ) VALUES (1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(id) DO UPDATE SET
                temperature = excluded.temperature,
                top_p = excluded.top_p,
                top_k = excluded.top_k,
                seed = excluded.seed,
                min_p = excluded.min_p,
                randomize_seed = excluded.randomize_seed,
                create_log = excluded.create_log,
                model = excluded.model,
                use_lora = excluded.use_lora,
                tool_scope = excluded.tool_scope,
                tool_scope_saved = excluded.tool_scope_saved,
                updated_at = CURRENT_TIMESTAMP
            """,
            (
                saved["temperature"],
                saved["top_p"],
                saved["top_k"],
                saved["seed"],
                saved["min_p"],
                int(saved["randomize_seed"]),
                int(saved["create_log"]),
                saved["model"],
                int(saved["use_lora"]),
                json.dumps(saved["tool_scope"]),
                int(saved["tool_scope_saved"]),
            ),
        )
        return saved


RUN_BENCHMARK_SETTINGS = RunBenchmarkSettingsRepository()
