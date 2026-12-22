"""SQLite repository for cached model generation parameters."""

import json

from config import PROJECT_ROOT
from models.sqlite_store import SQLiteStore


PARAMETER_SCHEMA = """
CREATE TABLE IF NOT EXISTS model_parameters (
    parameter_key TEXT PRIMARY KEY,
    parameters TEXT NOT NULL,
    threat_detection INTEGER NOT NULL DEFAULT 1 CHECK (threat_detection IN (0, 1)),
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
    columns={
        "model_parameters": {
            "threat_detection": (
                "INTEGER NOT NULL DEFAULT 1 "
                "CHECK (threat_detection IN (0, 1))"
            ),
        },
    },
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

    def all(self):
        """Return all saved JSON objects keyed by the repository key."""
        if not self.store.path().exists():
            return {}
        rows = self.store.fetch(
            f"SELECT {self.key_column}, {self.value_column} FROM {self.table} "
            f"ORDER BY {self.key_column}"
        )
        records = {}
        for row in rows:
            try:
                value = json.loads(row[1])
            except (TypeError, ValueError):
                continue
            if isinstance(value, dict):
                records[row[0]] = value
        return records


class ModelParameterRepository(JsonObjectRepository):
    """Read, update, and remove cached model parameters."""

    def __init__(self, store=STORE):
        super().__init__(
            "model_parameters",
            "parameter_key",
            "parameters",
            store,
        )

    def threat_detection(self, key, enabled=_UNSET):
        """Read or save the response detector state for one model."""
        if enabled is _UNSET:
            if not self.store.path().exists():
                return True
            row = self.store.fetch(
                "SELECT threat_detection FROM model_parameters "
                "WHERE parameter_key = ?",
                (key,),
                one=True,
            )
            return True if not row else bool(row[0])
        if not isinstance(enabled, bool):
            raise ValueError("Threat detection state must be a boolean")
        self.store.execute(
            """
            INSERT INTO model_parameters (
                parameter_key,
                parameters,
                threat_detection
            ) VALUES (?, '{}', ?)
            ON CONFLICT(parameter_key) DO UPDATE SET
                threat_detection = excluded.threat_detection,
                updated_at = CURRENT_TIMESTAMP
            """,
            (key, int(enabled)),
        )
        return enabled

    def delete(self, key):
        """Clear cached parameters while preserving detector state."""
        if not self.store.path().exists():
            return False
        rowcount, _lastrowid = self.store.execute(
            """
            UPDATE model_parameters
            SET parameters = '{}', updated_at = CURRENT_TIMESTAMP
            WHERE parameter_key = ?
            """,
            (key,),
        )
        return rowcount > 0

    def set_profile_name(self, parameter_key, profile_key, preset_name):
        """Save or clear a friendly name for one preset profile."""
        record = self.value(parameter_key)
        if not isinstance(record, dict):
            return False
        name = str(preset_name or "").strip()
        if len(name) > 80:
            raise ValueError("Preset name is too long (max 80 characters).")
        updated_record = dict(record)
        for field in ("n_ctx_profiles", "invalid_ctx_profiles"):
            profiles = record.get(field)
            if not isinstance(profiles, dict) or profile_key not in profiles:
                continue
            profile = profiles.get(profile_key)
            if not isinstance(profile, dict):
                continue
            updated_profiles = dict(profiles)
            updated_profile = dict(profile)
            if name:
                updated_profile["preset_name"] = name
            else:
                updated_profile.pop("preset_name", None)
            updated_profiles[profile_key] = updated_profile
            updated_record[field] = updated_profiles
            self.value(parameter_key, updated_record)
            return True
        return False

    def delete_profile(self, parameter_key, profile_key):
        """Remove one saved preset profile from a model parameter record."""
        record = self.value(parameter_key)
        if not isinstance(record, dict):
            return False

        updated_record = dict(record)
        changed = False

        profiles = record.get("n_ctx_profiles")
        if isinstance(profiles, dict) and profile_key in profiles:
            updated_profiles = dict(profiles)
            del updated_profiles[profile_key]
            if updated_profiles:
                updated_record["n_ctx_profiles"] = updated_profiles
            else:
                updated_record.pop("n_ctx_profiles", None)
            changed = True

        invalid_profiles = record.get("invalid_ctx_profiles")
        if isinstance(invalid_profiles, dict) and profile_key in invalid_profiles:
            updated_invalid = dict(invalid_profiles)
            del updated_invalid[profile_key]
            if updated_invalid:
                updated_record["invalid_ctx_profiles"] = updated_invalid
            else:
                updated_record.pop("invalid_ctx_profiles", None)
            changed = True

        if not changed:
            return False
        self.value(parameter_key, updated_record)
        return True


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
