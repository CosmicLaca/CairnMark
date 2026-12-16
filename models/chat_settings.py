"""SQLite persistence for chat form, switches, and attachment defaults."""

import json
from functools import partialmethod

from config import PROJECT_ROOT
from models.sqlite_store import SQLiteStore


CHAT_PARAMETER_DEFAULTS = {
    "temperature": 0.7,
    "top_p": 1.0,
    "top_k": 40,
    "seed": 4294967295,
    "history_limit": 4,
    "min_p": 0.05,
}
CHAT_PARAMETER_CONVERTERS = {
    "temperature": float,
    "top_p": float,
    "top_k": int,
    "seed": int,
    "history_limit": int,
    "min_p": float,
}
VIDEO_FPS_VALUES = (0.1, 0.25, 0.5, 1.0, 2.0, 4.0, 8.0, 16.0)
DEFAULT_VIDEO_FPS = 2.0
DEFAULT_MINERU_TIMEOUT = 3
MINERU_TIMEOUT_MIN = 1
MINERU_TIMEOUT_MAX = 30
DEFAULT_AUTO_COMPACT_THRESHOLD = 75
AUTO_COMPACT_THRESHOLD_MIN = 5
AUTO_COMPACT_THRESHOLD_MAX = 100
OLD_DEFAULT_TAG_PROMPT = (
    "Create #tags only about the previous assistant response for search engine. "
    "No need anything else just standard # tags about the provided previous content."
)
DEFAULT_TAG_PROMPT = (
    "Extract 3-12 concise search keywords from the previous assistant response only. "
    "Output keywords only: no hashtags, no numbering, no explanations. "
    "Format exactly as: keyword1; keyword2; keyword3; "
    "Use lowercase, normalize similar terms, prefer specific reusable keywords, and separate with '; '."
)
TAG_SEARCH_TARGETS = ("body", "tags", "both", "none")
TAG_SEARCH_MODES = ("exact", "semantic")
DEFAULT_TAG_SEARCH_TARGET = "tags"
DEFAULT_TAG_SEARCH_MODE = "exact"
DEFAULT_SEMANTIC_THRESHOLD = 0.35
SEMANTIC_THRESHOLD_MIN = 0.0
SEMANTIC_THRESHOLD_MAX = 1.0
DEFAULT_SEMANTIC_MAX_RESULTS = 20
SEMANTIC_MAX_RESULTS_MIN = 1
SEMANTIC_MAX_RESULTS_MAX = 100
CHAT_SETTINGS_COLUMNS = (
    "id",
    "model_name",
    "system_prompt",
    *CHAT_PARAMETER_DEFAULTS,
    "updated_at",
)
CHAT_SETTINGS_COLUMNS_SQL = """
    id INTEGER PRIMARY KEY CHECK (id = 1),
    model_name TEXT NOT NULL DEFAULT '',
    system_prompt TEXT NOT NULL DEFAULT '',
    temperature REAL,
    top_p REAL,
    top_k INTEGER,
    seed INTEGER,
    history_limit INTEGER,
    min_p REAL,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
"""
CHAT_SETTINGS_DEFAULT_SQL = {
    **{
        key: ("NULL" if value is None else repr(value))
        for key, value in CHAT_PARAMETER_DEFAULTS.items()
    },
    "model_name": "''",
    "system_prompt": "''",
    "updated_at": "CURRENT_TIMESTAMP",
}

SETTINGS_SCHEMA = f"""
CREATE TABLE IF NOT EXISTS chat_settings ({CHAT_SETTINGS_COLUMNS_SQL});

CREATE TABLE IF NOT EXISTS chat_attachment_settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    save_original_media INTEGER NOT NULL DEFAULT 0,
    attach_audio INTEGER NOT NULL DEFAULT 0,
    video_fps REAL NOT NULL DEFAULT 2,
    send_all_previous INTEGER NOT NULL DEFAULT 0,
    stream_responses INTEGER NOT NULL DEFAULT 0,
    cache_prompt INTEGER NOT NULL DEFAULT 1,
    weighted_history INTEGER NOT NULL DEFAULT 0,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS chat_seed_settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    randomize_seed INTEGER NOT NULL DEFAULT 0,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS chat_history_settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    send_all_previous INTEGER NOT NULL DEFAULT 0,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS chat_compact_settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    auto_compact INTEGER NOT NULL DEFAULT 0,
    threshold INTEGER NOT NULL DEFAULT 75,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS mineru_settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    endpoint TEXT NOT NULL DEFAULT 'http://127.0.0.1:8100',
    api_key TEXT,
    timeout INTEGER NOT NULL DEFAULT 3,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS languagetool_settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    endpoint_url TEXT NOT NULL DEFAULT 'http://127.0.0.1:8081/v2',
    username TEXT NOT NULL DEFAULT '',
    access_token TEXT NOT NULL DEFAULT '',
    mother_tongue TEXT NOT NULL DEFAULT '',
    preferred_variants TEXT NOT NULL DEFAULT '',
    enabled_rules TEXT NOT NULL DEFAULT '',
    disabled_rules TEXT NOT NULL DEFAULT '',
    enabled_categories TEXT NOT NULL DEFAULT '',
    disabled_categories TEXT NOT NULL DEFAULT 'TYPOS',
    enabled_only TEXT NOT NULL DEFAULT '',
    dicts TEXT NOT NULL DEFAULT '',
    level TEXT NOT NULL DEFAULT 'default',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS chat_tag_search_settings (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    tag_mode TEXT NOT NULL DEFAULT 'manual',
    tag_model TEXT NOT NULL DEFAULT '',
    tag_prompt TEXT NOT NULL DEFAULT '',
    embedding_enabled INTEGER NOT NULL DEFAULT 0,
    embedding_model TEXT NOT NULL DEFAULT '',
    search_target TEXT NOT NULL DEFAULT 'both',
    search_mode TEXT NOT NULL DEFAULT 'exact',
    case_sensitive INTEGER NOT NULL DEFAULT 0,
    whole_word INTEGER NOT NULL DEFAULT 0,
    include_user_requests INTEGER NOT NULL DEFAULT 0,
    semantic_threshold REAL NOT NULL DEFAULT 0.35,
    semantic_max_results INTEGER NOT NULL DEFAULT 20,
    normalize_embeddings INTEGER NOT NULL DEFAULT 1,
    tag_generation_params TEXT NOT NULL DEFAULT '{{}}',
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
"""


def _migrate_chat_settings(connection):
    """Keep older singleton setting tables compatible with the current schema."""
    existing = {
        row[1]: row for row in connection.execute("PRAGMA table_info(chat_settings)")
    }
    parameter_columns = tuple(CHAT_PARAMETER_DEFAULTS)
    extra_columns = {
        column for column in existing if column not in CHAT_SETTINGS_COLUMNS
    }
    needs_rebuild = existing and (
        any(column not in existing for column in CHAT_SETTINGS_COLUMNS)
        or any(
            existing.get(column, (None, None, None, 0))[3]
            for column in parameter_columns
        )
        or bool(extra_columns)
    )
    if needs_rebuild:
        select_columns = ", ".join(
            column if column in existing else CHAT_SETTINGS_DEFAULT_SQL[column]
            for column in CHAT_SETTINGS_COLUMNS
        )
        connection.execute("DROP TABLE IF EXISTS chat_settings_new")
        connection.execute(
            f"CREATE TABLE chat_settings_new ({CHAT_SETTINGS_COLUMNS_SQL})"
        )
        connection.execute(
            f"INSERT INTO chat_settings_new ({', '.join(CHAT_SETTINGS_COLUMNS)}) "
            f"SELECT {select_columns} FROM chat_settings"
        )
        connection.execute("DROP TABLE chat_settings")
        connection.execute("ALTER TABLE chat_settings_new RENAME TO chat_settings")


    connection.execute(
        """
        INSERT INTO chat_history_settings (id, send_all_previous)
        SELECT 1, send_all_previous
        FROM chat_attachment_settings
        WHERE id = 1
          AND NOT EXISTS (SELECT 1 FROM chat_history_settings WHERE id = 1)
        """
    )


SETTINGS_STORE = SQLiteStore(
    "DATABASE_PATH",
    default_path=PROJECT_ROOT / "instance" / "cairnmark.db",
    schema=SETTINGS_SCHEMA,
    columns={
        "mineru_settings": {
            "api_key": "TEXT",
            "timeout": "INTEGER NOT NULL DEFAULT 3",
        },
        "chat_attachment_settings": {
            "video_fps": "REAL NOT NULL DEFAULT 2",
            "send_all_previous": "INTEGER NOT NULL DEFAULT 0",
            "stream_responses": "INTEGER NOT NULL DEFAULT 0",
            "cache_prompt": "INTEGER NOT NULL DEFAULT 1",
            "weighted_history": "INTEGER NOT NULL DEFAULT 0",
        },
        "chat_compact_settings": {
            "threshold": "INTEGER NOT NULL DEFAULT 75",
        },
        "chat_tag_search_settings": {
            "tag_mode": "TEXT NOT NULL DEFAULT 'manual'",
            "tag_model": "TEXT NOT NULL DEFAULT ''",
            "tag_prompt": "TEXT NOT NULL DEFAULT ''",
            "embedding_enabled": "INTEGER NOT NULL DEFAULT 0",
            "embedding_model": "TEXT NOT NULL DEFAULT ''",
            "search_target": "TEXT NOT NULL DEFAULT 'both'",
            "search_mode": "TEXT NOT NULL DEFAULT 'exact'",
            "case_sensitive": "INTEGER NOT NULL DEFAULT 0",
            "whole_word": "INTEGER NOT NULL DEFAULT 0",
            "include_user_requests": "INTEGER NOT NULL DEFAULT 0",
            "semantic_threshold": "REAL NOT NULL DEFAULT 0.35",
            "semantic_max_results": "INTEGER NOT NULL DEFAULT 20",
            "normalize_embeddings": "INTEGER NOT NULL DEFAULT 1",
            "tag_generation_params": "TEXT NOT NULL DEFAULT '{}'",
        },
    },
    migrate=_migrate_chat_settings,
)

_UNSET = object()
_SWITCH_TABLES = {
    "randomize_seed": "chat_seed_settings",
    "send_all_previous": "chat_history_settings",
    "auto_compact": "chat_compact_settings",
}
_SETTING_GROUPS = {
    "attachments": {
        "table": "chat_attachment_settings",
        "columns": (
            "save_original_media",
            "attach_audio",
            "video_fps",
            "send_all_previous",
            "stream_responses",
            "cache_prompt",
            "weighted_history",
        ),
        "defaults": {
            "save_original_media": False,
            "attach_audio": False,
            "video_fps": DEFAULT_VIDEO_FPS,
            "send_all_previous": False,
            "stream_responses": False,
            "cache_prompt": True,
            "weighted_history": False,
            "randomize_seed": False,
        },
        "booleans": {
            "save_original_media",
            "attach_audio",
            "send_all_previous",
            "stream_responses",
            "cache_prompt",
            "weighted_history",
            "randomize_seed",
        },
        "choices": {"video_fps": VIDEO_FPS_VALUES},
        "switches": ("randomize_seed", "send_all_previous"),
    },
    "compact": {
        "table": "chat_compact_settings",
        "columns": ("auto_compact", "threshold"),
        "defaults": {
            "auto_compact": False,
            "threshold": DEFAULT_AUTO_COMPACT_THRESHOLD,
        },
        "booleans": {"auto_compact"},
        "ranges": {
            "threshold": (
                AUTO_COMPACT_THRESHOLD_MIN,
                AUTO_COMPACT_THRESHOLD_MAX,
            ),
        },
    },
    "mineru": {
        "table": "mineru_settings",
        "columns": ("endpoint", "api_key", "timeout"),
        "defaults": {
            "endpoint": "http://127.0.0.1:8100",
            "api_key": "",
            "timeout": DEFAULT_MINERU_TIMEOUT,
        },
        "text": {"endpoint", "api_key"},
        "ranges": {
            "timeout": (MINERU_TIMEOUT_MIN, MINERU_TIMEOUT_MAX),
        },
        "reports_configured": True,
    },
    "languagetool": {
        "table": "languagetool_settings",
        "columns": (
            "endpoint_url",
            "username",
            "access_token",
            "mother_tongue",
            "preferred_variants",
            "enabled_rules",
            "disabled_rules",
            "enabled_categories",
            "disabled_categories",
            "enabled_only",
            "dicts",
            "level",
        ),
        "defaults": {
            "endpoint_url": "http://127.0.0.1:8081/v2",
            "username": "",
            "access_token": "",
            "mother_tongue": "",
            "preferred_variants": "",
            "enabled_rules": "",
            "disabled_rules": "",
            "enabled_categories": "",
            "disabled_categories": "TYPOS",
            "enabled_only": "",
            "dicts": "",
            "level": "default",
        },
        "text": {
            "endpoint_url",
            "username",
            "access_token",
            "mother_tongue",
            "preferred_variants",
            "enabled_rules",
            "disabled_rules",
            "enabled_categories",
            "disabled_categories",
            "enabled_only",
            "dicts",
            "level",
        },
    },
    "tag_search": {
        "table": "chat_tag_search_settings",
        "columns": (
            "tag_mode",
            "tag_model",
            "tag_prompt",
            "embedding_enabled",
            "embedding_model",
            "search_target",
            "search_mode",
            "case_sensitive",
            "whole_word",
            "include_user_requests",
            "semantic_threshold",
            "semantic_max_results",
            "normalize_embeddings",
            "tag_generation_params",
        ),
        "defaults": {
            "tag_mode": "manual",
            "tag_model": "",
            "tag_prompt": DEFAULT_TAG_PROMPT,
            "embedding_enabled": False,
            "embedding_model": "",
            "search_target": DEFAULT_TAG_SEARCH_TARGET,
            "search_mode": DEFAULT_TAG_SEARCH_MODE,
            "case_sensitive": False,
            "whole_word": False,
            "include_user_requests": False,
            "semantic_threshold": DEFAULT_SEMANTIC_THRESHOLD,
            "semantic_max_results": DEFAULT_SEMANTIC_MAX_RESULTS,
            "normalize_embeddings": True,
            "tag_generation_params": {},
        },
        "booleans": {
            "embedding_enabled",
            "case_sensitive",
            "whole_word",
            "include_user_requests",
            "normalize_embeddings",
        },
        "choices": {
            "tag_mode": ("manual", "auto"),
            "search_target": TAG_SEARCH_TARGETS,
            "search_mode": TAG_SEARCH_MODES,
        },
        "text": {"tag_model", "tag_prompt", "embedding_model"},
        "ranges": {
            "semantic_max_results": (
                SEMANTIC_MAX_RESULTS_MIN,
                SEMANTIC_MAX_RESULTS_MAX,
            ),
        },
        "float_ranges": {
            "semantic_threshold": (
                SEMANTIC_THRESHOLD_MIN,
                SEMANTIC_THRESHOLD_MAX,
            ),
        },
        "json": {"tag_generation_params"},
    },
}


class ChatSettingsRepository:
    """Read and update the singleton chat configuration records."""

    def __init__(self, store=SETTINGS_STORE):
        self.store = store

    def form(self, values=_UNSET):
        """Read the saved chat form, or replace it when values are supplied."""
        if values is not _UNSET:
            writable_columns = (
                "model_name",
                "system_prompt",
                *CHAT_PARAMETER_DEFAULTS,
            )
            saved = [values.get("model_name", ""), values.get("system_prompt", "")]
            for key, converter in CHAT_PARAMETER_CONVERTERS.items():
                value = values.get(key, CHAT_PARAMETER_DEFAULTS[key])
                if isinstance(value, str):
                    value = value.strip() or None
                saved.append(None if value is None else converter(value))
            assignments = ",\n                ".join(
                f"{column} = excluded.{column}" for column in writable_columns
            )
            self.store.execute(
                f"""
                INSERT INTO chat_settings (id, {', '.join(writable_columns)})
                VALUES (1, {', '.join('?' for _column in writable_columns)})
                ON CONFLICT(id) DO UPDATE SET
                    {assignments},
                    updated_at = CURRENT_TIMESTAMP
                """,
                saved,
            )
            return values

        defaults = {"model_name": "", "system_prompt": "", **CHAT_PARAMETER_DEFAULTS}
        if not self.store.path().exists():
            return defaults
        parameter_columns = tuple(CHAT_PARAMETER_DEFAULTS)
        row = self.store.fetch(
            "SELECT model_name, system_prompt, "
            + ", ".join(parameter_columns)
            + " FROM chat_settings WHERE id = 1",
            one=True,
        )
        if not row:
            return defaults
        result = {
            "model_name": row[0] or "",
            "system_prompt": row[1] or "",
            **{
                column: row[index]
                for index, column in enumerate(parameter_columns, start=2)
            },
        }
        if result["min_p"] is None:
            result["min_p"] = CHAT_PARAMETER_DEFAULTS["min_p"]
        return result

    def switch(self, name, value=_UNSET):
        """Read or update a named boolean chat switch."""
        try:
            table = _SWITCH_TABLES[name]
        except KeyError as error:
            raise KeyError(f"Unsupported chat switch: {name}") from error
        if value is _UNSET:
            if not self.store.path().exists():
                return False
            row = self.store.fetch(
                f"SELECT {name} FROM {table} WHERE id = 1",
                one=True,
            )
            return bool(row[0]) if row else False
        saved = bool(value)
        self.store.execute(
            f"""
            INSERT INTO {table} (id, {name}) VALUES (1, ?)
            ON CONFLICT(id) DO UPDATE SET
                {name} = excluded.{name},
                updated_at = CURRENT_TIMESTAMP
            """,
            (int(saved),),
        )
        return saved

    def _ensure_group_columns(self, spec):
        """Add missing columns declared by a settings group spec."""
        table = spec["table"]
        if not self.store.path().exists():
            return
        rows = self.store.fetch(f"PRAGMA table_info({table})")
        existing = {row[1] for row in rows}
        if not existing:
            return
        for column in spec["columns"]:
            if column in existing:
                continue
            default = spec["defaults"].get(column, "")
            if isinstance(default, bool):
                default_sql = "1" if default else "0"
            elif isinstance(default, (int, float)):
                default_sql = str(default)
            else:
                default_sql = "'" + str(default).replace("'", "''") + "'"
            self.store.execute(
                f"ALTER TABLE {table} ADD COLUMN {column} DEFAULT {default_sql}"
            )

    def group(self, name, updates=_UNSET):
        """Read or partially update a declared singleton settings group."""
        try:
            spec = _SETTING_GROUPS[name]
        except KeyError as error:
            raise KeyError(f"Unsupported chat settings group: {name}") from error

        self._ensure_group_columns(spec)
        columns = spec["columns"]
        row = None
        if self.store.path().exists():
            row = self.store.fetch(
                f"SELECT {', '.join(columns)} FROM {spec['table']} WHERE id = 1",
                one=True,
            )
        values = dict(spec["defaults"])
        if row:
            values.update(zip(columns, row))
        for switch in spec.get("switches", ()):
            values[switch] = self.switch(switch)
        if updates is not _UNSET:
            values.update(updates)
            for switch in spec.get("switches", ()):
                if switch in updates:
                    values[switch] = self.switch(switch, updates[switch])

        values = self._normalize_group(spec, values, configured=bool(row))
        if updates is _UNSET:
            return values

        assignments = ",\n                ".join(
            f"{column} = excluded.{column}" for column in columns
        )
        saved = []
        for column in columns:
            if column in spec.get("booleans", ()):
                saved.append(int(values[column]))
            elif column in spec.get("json", ()):
                saved.append(json.dumps(values.get(column) or {}, ensure_ascii=False))
            elif name == "mineru" and column == "api_key":
                saved.append(values[column] or None)
            else:
                saved.append(values[column])
        self.store.execute(
            f"""
            INSERT INTO {spec['table']} (id, {', '.join(columns)})
            VALUES (1, {', '.join('?' for _column in columns)})
            ON CONFLICT(id) DO UPDATE SET
                {assignments},
                updated_at = CURRENT_TIMESTAMP
            """,
            saved,
        )
        if spec.get("reports_configured"):
            values["configured"] = True
        return values

    @staticmethod
    def _normalize_group(spec, values, *, configured):
        """Normalize corrupt or partially supplied values from one group."""
        normalized = dict(values)
        defaults = spec["defaults"]
        for field in spec.get("booleans", ()):
            normalized[field] = bool(normalized.get(field))
        for field, choices in spec.get("choices", {}).items():
            raw = normalized.get(field, defaults[field])
            if any(isinstance(choice, str) for choice in choices):
                value = str(raw).strip().lower() if isinstance(raw, str) else raw
                normalized[field] = value if value in choices else defaults[field]
            else:
                try:
                    value = float(raw)
                except (TypeError, ValueError):
                    value = defaults[field]
                normalized[field] = value if value in choices else defaults[field]
        for field, (minimum, maximum) in spec.get("ranges", {}).items():
            value = normalized.get(field)
            try:
                value = int(value) if not isinstance(value, bool) else None
            except (TypeError, ValueError):
                value = None
            normalized[field] = (
                value if value is not None and minimum <= value <= maximum
                else defaults[field]
            )
        for field, (minimum, maximum) in spec.get("float_ranges", {}).items():
            value = normalized.get(field)
            try:
                value = float(value) if not isinstance(value, bool) else None
            except (TypeError, ValueError):
                value = None
            if value is None or value < minimum or value > maximum:
                value = defaults[field]
            normalized[field] = float(value)
        for field in spec.get("text", ()):
            normalized[field] = str(normalized.get(field) or "").strip()
        for field in spec.get("json", ()):
            raw = normalized.get(field, defaults.get(field, {}))
            if isinstance(raw, str):
                try:
                    raw = json.loads(raw)
                except Exception:
                    raw = defaults.get(field, {})
            normalized[field] = raw if isinstance(raw, dict) else defaults.get(field, {})
        if "tag_prompt" in normalized:
            if not normalized["tag_prompt"] or normalized["tag_prompt"] == OLD_DEFAULT_TAG_PROMPT:
                normalized["tag_prompt"] = defaults.get("tag_prompt", DEFAULT_TAG_PROMPT)
        if "endpoint" in normalized:
            normalized["endpoint"] = (
                normalized["endpoint"].rstrip("/") or defaults["endpoint"]
            )
        if spec.get("reports_configured"):
            normalized["configured"] = configured
        return normalized



    save_form = form
    attachments = partialmethod(group, "attachments")
    compact = partialmethod(group, "compact")
    mineru = partialmethod(group, "mineru")


CHAT_SETTINGS = ChatSettingsRepository()
