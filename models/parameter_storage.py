"""SQLite repository for cached model generation parameters."""

import json

from config import PROJECT_ROOT
from models.sqlite_store import SQLiteStore


PARAMETER_SCHEMA = """
CREATE TABLE IF NOT EXISTS model_parameters (
    parameter_key TEXT PRIMARY KEY,
    parameters TEXT NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
CREATE TABLE IF NOT EXISTS lora_settings (
    model_key TEXT PRIMARY KEY,
    settings TEXT NOT NULL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
)
"""
STORE = SQLiteStore(
    "PARAMETER_DATABASE_PATH",
    default_path=PROJECT_ROOT / "instance" / "parameters.db",
    schema=PARAMETER_SCHEMA,
)
_UNSET = object()


class JsonObjectRepository:
    """Read, replace, and optionally delete keyed JSON objects."""

    def __init__(self, table, key_column, value_column, store=STORE):
        self.table = table
        self.key_column = key_column
        self.value_column = value_column
        self.store = store

    def value(self, key, value=_UNSET):
        """Read one object, or save it when a value is supplied."""
        if value is _UNSET:
            if not self.store.path().exists():
                return None
            row = self.store.fetch(
                f"SELECT {self.value_column} FROM {self.table} "
                f"WHERE {self.key_column} = ?",
                (key,),
                one=True,
            )
            if not row:
                return None
            try:
                value = json.loads(row[0])
            except (TypeError, ValueError):
                return None
            return value if isinstance(value, dict) else None

        self.store.execute(
            f"""
            INSERT INTO {self.table} ({self.key_column}, {self.value_column})
            VALUES (?, ?)
            ON CONFLICT({self.key_column}) DO UPDATE SET
                {self.value_column} = excluded.{self.value_column},
                updated_at = CURRENT_TIMESTAMP
            """,
            (key, json.dumps(value, ensure_ascii=False)),
        )
        return value

    def delete(self, key):
        """Remove one keyed object when the repository supports deletion."""
        if not self.store.path().exists():
            return False
        rowcount, _lastrowid = self.store.execute(
            f"DELETE FROM {self.table} WHERE {self.key_column} = ?",
            (key,),
        )
        return rowcount > 0


class ModelParameterRepository(JsonObjectRepository):
    """Read, update, and remove cached model parameters."""

    def __init__(self, store=STORE):
        super().__init__(
            "model_parameters",
            "parameter_key",
            "parameters",
            store,
        )


class LoraSettingsRepository(JsonObjectRepository):
    """Read and save per-model LoRA settings."""

    def __init__(self, store=STORE):
        super().__init__(
            "lora_settings",
            "model_key",
            "settings",
            store,
        )


MODEL_PARAMETERS = ModelParameterRepository()
LORA_SETTINGS = LoraSettingsRepository()
