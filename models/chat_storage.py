"""SQLite repository for messages, saved chats, and saved prompts."""

import base64
import json
import uuid
from datetime import datetime, timedelta, timezone
from functools import partial

from config import PROJECT_ROOT
from models.model_quality import normalize_rating
from models.sqlite_store import SQLiteStore


CHAT_SCHEMA = """
CREATE TABLE IF NOT EXISTS chat_tabs (
    tab_id INTEGER PRIMARY KEY AUTOINCREMENT,
    uuid TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL DEFAULT '',
    position INTEGER NOT NULL DEFAULT 0,
    is_active INTEGER NOT NULL DEFAULT 0,
    setup_enabled INTEGER NOT NULL DEFAULT 0,
    setup_json TEXT NOT NULL DEFAULT '{}',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS chat_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
    content TEXT NOT NULL,
    model_name TEXT NOT NULL DEFAULT '',
    provider TEXT NOT NULL DEFAULT '',
    response_time REAL NOT NULL DEFAULT 0,
    input_tokens INTEGER NOT NULL DEFAULT 0,
    output_tokens INTEGER NOT NULL DEFAULT 0,
    model_context_window INTEGER NOT NULL DEFAULT 0,
    system_prompt TEXT NOT NULL DEFAULT '',
    saved_system_prompt_name TEXT NOT NULL DEFAULT '',
    request_body TEXT NOT NULL DEFAULT '',
    weighted_history_used INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    tab_uuid TEXT NOT NULL DEFAULT '',
    parent INTEGER NOT NULL DEFAULT 0,
    default_response INTEGER NOT NULL DEFAULT 0,
    feedback INTEGER NOT NULL DEFAULT 1,
    model_quality REAL NOT NULL DEFAULT 0,
    reply_speed_tps REAL NOT NULL DEFAULT 0,
    reply_speed_ref_tps REAL NOT NULL DEFAULT 0,
    reply_speed_ratio REAL NOT NULL DEFAULT 0,
    reply_speed_basis TEXT NOT NULL DEFAULT '',
    reply_speed_cold_start INTEGER NOT NULL DEFAULT 0,
    tags TEXT NOT NULL DEFAULT '',
    tags_embedding BLOB NOT NULL DEFAULT X''
);

CREATE TABLE IF NOT EXISTS saved_chats (
    name TEXT PRIMARY KEY,
    messages TEXT NOT NULL,
    tab_setup_json TEXT NOT NULL DEFAULT '{}',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS saved_system_prompts (
    name TEXT PRIMARY KEY,
    content TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
"""

SQL_TIMESTAMP_FORMAT = "%Y-%m-%d %H:%M:%S"
MESSAGE_COLUMNS = (
    "role",
    "content",
    "model_name",
    "provider",
    "response_time",
    "input_tokens",
    "output_tokens",
    "model_context_window",
    "system_prompt",
    "saved_system_prompt_name",
    "request_body",
    "weighted_history_used",
    "preview_images",
    "has_audio",
    "preview_media",
    "compacted",
    "is_error",
    "used_tools",
    "used_skills",
    "mtp_used",
    "speculative_type",
    "mtp_draft_tokens",
    "mtp_accepted_tokens",
    "generated_documents",
    "tab_uuid",
    "created_at",
    "parent",
    "default_response",
    "feedback",
    "model_quality",
    "reply_speed_tps",
    "reply_speed_ref_tps",
    "reply_speed_ratio",
    "reply_speed_basis",
    "reply_speed_cold_start",
    "tags",
    "tags_embedding",
)
MESSAGE_DEFAULTS = {
    "role": "user",
    "content": "",
    "model_name": "",
    "provider": "",
    "response_time": 0,
    "input_tokens": 0,
    "output_tokens": 0,
    "model_context_window": 0,
    "system_prompt": "",
    "saved_system_prompt_name": "",
    "request_body": "",
    "weighted_history_used": False,
    "preview_images": [],
    "has_audio": False,
    "preview_media": [],
    "compacted": False,
    "is_error": False,
    "used_tools": [],
    "used_skills": [],
    "mtp_used": False,
    "speculative_type": "",
    "mtp_draft_tokens": 0,
    "mtp_accepted_tokens": 0,
    "generated_documents": [],
    "tab_uuid": "",
    "parent": 0,
    "default_response": 0,
    "feedback": 1,
    "model_quality": 0,
    "reply_speed_tps": 0,
    "reply_speed_ref_tps": 0,
    "reply_speed_ratio": 0,
    "reply_speed_basis": "",
    "reply_speed_cold_start": False,
    "tags": "",
    "tags_embedding": b"",
}
LATER_MESSAGE_COLUMNS = {
    "model_name": "TEXT NOT NULL DEFAULT ''",
    "provider": "TEXT NOT NULL DEFAULT ''",
    "response_time": "REAL NOT NULL DEFAULT 0",
    "input_tokens": "INTEGER NOT NULL DEFAULT 0",
    "output_tokens": "INTEGER NOT NULL DEFAULT 0",
    "model_context_window": "INTEGER NOT NULL DEFAULT 0",
    "system_prompt": "TEXT NOT NULL DEFAULT ''",
    "saved_system_prompt_name": "TEXT NOT NULL DEFAULT ''",
    "request_body": "TEXT NOT NULL DEFAULT ''",
    "weighted_history_used": "INTEGER NOT NULL DEFAULT 0",
    "preview_images": "TEXT NOT NULL DEFAULT ''",
    "has_audio": "INTEGER NOT NULL DEFAULT 0",
    "preview_media": "TEXT NOT NULL DEFAULT ''",
    "compacted": "INTEGER NOT NULL DEFAULT 0",
    "is_error": "INTEGER NOT NULL DEFAULT 0",
    "used_tools": "TEXT NOT NULL DEFAULT ''",
    "used_skills": "TEXT NOT NULL DEFAULT ''",
    "mtp_used": "INTEGER NOT NULL DEFAULT 0",
    "speculative_type": "TEXT NOT NULL DEFAULT ''",
    "mtp_draft_tokens": "INTEGER NOT NULL DEFAULT 0",
    "mtp_accepted_tokens": "INTEGER NOT NULL DEFAULT 0",
    "generated_documents": "TEXT NOT NULL DEFAULT ''",
    "tab_uuid": "TEXT NOT NULL DEFAULT ''",
    "parent": "INTEGER NOT NULL DEFAULT 0",
    "default_response": "INTEGER NOT NULL DEFAULT 0",
    "feedback": "INTEGER NOT NULL DEFAULT 1",
    "model_quality": "REAL NOT NULL DEFAULT 0",
    "reply_speed_tps": "REAL NOT NULL DEFAULT 0",
    "reply_speed_ref_tps": "REAL NOT NULL DEFAULT 0",
    "reply_speed_ratio": "REAL NOT NULL DEFAULT 0",
    "reply_speed_basis": "TEXT NOT NULL DEFAULT ''",
    "reply_speed_cold_start": "INTEGER NOT NULL DEFAULT 0",
    "tags": "TEXT NOT NULL DEFAULT ''",
    "tags_embedding": "BLOB NOT NULL DEFAULT X''",
}
SAVED_RECORDS = {
    "chat": ("saved_chats", "messages", True),
    "system_prompt": ("saved_system_prompts", "content", False),
}
_UNSET = object()



def _normalize_tags_embedding(value):
    """Return embedding bytes from bytes, memoryview, or base64 text."""
    if isinstance(value, memoryview):
        value = value.tobytes()
    if isinstance(value, (bytes, bytearray)):
        return bytes(value)
    if isinstance(value, str):
        raw = value.strip()
        if not raw:
            return b""
        try:

            padded = raw + "=" * (-len(raw) % 4)
            return base64.b64decode(padded, validate=True)
        except Exception:
            return b""
    return b""
def _parse_list(value, *, csv_fallback=False):
    """Decode a stored JSON list, optionally accepting legacy CSV text."""
    if not value:
        return []
    if isinstance(value, list):
        return value
    try:
        parsed = json.loads(value)
    except (ValueError, TypeError):
        if csv_fallback:
            return [part.strip() for part in str(value).split(",") if part.strip()]
        return []
    if isinstance(parsed, list):
        return parsed
    if isinstance(parsed, str):
        return [parsed] if parsed else []
    return []


def _stored_list(value):
    """Serialize list-like preview metadata while retaining legacy strings."""
    if isinstance(value, (list, tuple)):
        return json.dumps(list(value), ensure_ascii=False)
    return "" if value in (None, "") else str(value)


def _sql_timestamp(value=None):
    """Return a UTC timestamp in SQLite's standard text representation."""
    moment = value or datetime.now(timezone.utc)
    return moment.strftime(SQL_TIMESTAMP_FORMAT)


def _timestamp_saved_messages(messages):
    """Add ordered timestamps only where legacy saved messages lack them."""
    normalized = []
    changed = False
    fallback = datetime.now(timezone.utc).replace(microsecond=0)
    previous = None
    for index, message in enumerate(messages):
        item = dict(message)
        created_at = str(item.get("created_at") or "").strip()
        if created_at:
            try:
                previous = datetime.strptime(created_at, SQL_TIMESTAMP_FORMAT)
            except ValueError:
                previous = None
        else:
            moment = (
                previous + timedelta(seconds=1)
                if previous
                else fallback + timedelta(seconds=index)
            )
            item["created_at"] = _sql_timestamp(moment)
            previous = moment
            changed = True
        normalized.append(item)
    return normalized, changed


CHAT_STORE = SQLiteStore(
    "CHAT_DATABASE_PATH",
    default_path=PROJECT_ROOT / "instance" / "chathistory.db",
    schema=CHAT_SCHEMA,
    columns={
        "chat_messages": LATER_MESSAGE_COLUMNS,
        "chat_tabs": {
            "uuid": "TEXT NOT NULL DEFAULT ''",
            "is_active": "INTEGER NOT NULL DEFAULT 0",
            "setup_enabled": "INTEGER NOT NULL DEFAULT 0",
            "setup_json": "TEXT NOT NULL DEFAULT '{}'",
            "updated_at": "TEXT NOT NULL DEFAULT ''",
        },
        "saved_chats": {
            "tab_setup_json": "TEXT NOT NULL DEFAULT '{}'",
        },
    },
)


class ChatRepository:
    """Persist the active conversation and reusable named chat records."""

    def __init__(self, store=CHAT_STORE):
        self.store = store
        self.active_tab_uuid = None

    def messages(self, values=_UNSET, tab_uuid=None):
        """Read the active conversation, or atomically replace it."""
        effective_tab = tab_uuid if tab_uuid is not None else self.active_tab_uuid
        if values is not _UNSET:
            normalized, _timestamps_added = _timestamp_saved_messages(values)
            for message in normalized:
                if not isinstance(message, dict):
                    continue
                message["tab_uuid"] = effective_tab or ""
            with self.store.transaction() as connection:
                self._replace(connection, normalized, tab_uuid=effective_tab)
            return normalized
        if not self.store.path().exists():
            return []
        if effective_tab:
            rows = self.store.fetch(
                "SELECT id, " + ", ".join(MESSAGE_COLUMNS)
                + " FROM chat_messages WHERE tab_uuid = ? ORDER BY id",
                (effective_tab,),
            )
        else:
            rows = self.store.fetch(
                "SELECT id, " + ", ".join(MESSAGE_COLUMNS)
                + " FROM chat_messages ORDER BY id"
            )
        messages = []
        for row in rows:
            message = dict(zip(("id", *MESSAGE_COLUMNS), row))
            message["preview_images"] = _parse_list(
                message["preview_images"],
                csv_fallback=True,
            )
            message["preview_media"] = _parse_list(message["preview_media"])
            message["used_tools"] = [
                item.strip()
                for item in _parse_list(message["used_tools"])
                if isinstance(item, str) and item.strip()
            ]
            message["used_skills"] = [
                item.strip()
                for item in _parse_list(message["used_skills"])
                if isinstance(item, str) and item.strip()
            ]
            message["generated_documents"] = _parse_list(
                message["generated_documents"]
            )
            message["has_audio"] = bool(message["has_audio"])
            message["weighted_history_used"] = bool(
                message["weighted_history_used"]
            )
            message["compacted"] = bool(message["compacted"])
            message["is_error"] = bool(message["is_error"])
            message["mtp_used"] = bool(message["mtp_used"])
            message["reply_speed_cold_start"] = bool(
                message["reply_speed_cold_start"]
            )
            message["tags_embedding"] = _normalize_tags_embedding(message.get("tags_embedding"))
            message["tags"] = str(message.get("tags") or "")
            for field, default in MESSAGE_DEFAULTS.items():
                if message[field] is None:
                    message[field] = default
            messages.append(message)
        return messages

    def count_messages(self, tab_uuid=""):
        normalized_tab = str(tab_uuid or "").strip()
        if not self.store.path().exists():
            return {"requests": 0, "responses": 0}
        if normalized_tab == "0":
            where = "WHERE tab_uuid IN (?, '')"
            params = (normalized_tab,)
        elif normalized_tab:
            where = "WHERE tab_uuid = ?"
            params = (normalized_tab,)
        else:
            where = ""
            params = ()
        rows = self.store.fetch(
            "SELECT role, COUNT(*) FROM chat_messages "
            + where
            + " GROUP BY role",
            params,
        )
        counts = {str(row[0]): int(row[1] or 0) for row in rows}
        return {
            "requests": counts.get("user", 0),
            "responses": counts.get("assistant", 0),
        }

    def request_history(
        self,
        messages,
        *,
        parent_user_id=None,
        repeated_user_message="",
    ):
        """Select default, included responses and optionally fork one request."""
        history = list(messages or [])
        defaults = {
            item.get("id"): item.get("default_response") or 0
            for item in history
            if item.get("role") == "user"
        }
        assistants = {}
        for item in history:
            if item.get("role") == "assistant":
                assistants.setdefault(item.get("parent") or 0, []).append(item)

        keep_ids = set()
        excluded_users = set()
        for parent, siblings in assistants.items():
            if not parent:
                keep_ids.update(
                    sibling.get("id")
                    for sibling in siblings
                    if sibling.get("feedback", 1) != 0
                )
                continue
            default_id = defaults.get(parent, 0)
            selected = next(
                (
                    sibling
                    for sibling in siblings
                    if default_id and sibling.get("id") == default_id
                ),
                siblings[0],
            )
            if selected.get("feedback", 1) == 0:
                excluded_users.add(parent)
            else:
                keep_ids.add(selected.get("id"))

        selected_history = []
        emitted = set()
        for item in history:
            role = item.get("role")
            item_id = item.get("id")
            if role == "assistant":
                if not (item.get("parent") or 0) and item_id in keep_ids:
                    selected_history.append(item)
                    emitted.add(item_id)
                continue
            if role == "user" and item_id in excluded_users:
                continue
            selected_history.append(item)
            if role == "user":
                for sibling in assistants.get(item_id, []):
                    sibling_id = sibling.get("id")
                    if sibling_id in keep_ids and sibling_id not in emitted:
                        selected_history.append(sibling)
                        emitted.add(sibling_id)
        selected_history.extend(
            item
            for item in history
            if item.get("role") == "assistant"
            and item.get("id") in keep_ids
            and item.get("id") not in emitted
        )

        if parent_user_id in (None, ""):
            return selected_history
        try:
            parent_id = int(parent_user_id)
        except (TypeError, ValueError):
            parent_id = None
        if parent_id is not None:
            selected_history = [
                item
                for item in selected_history
                if (item.get("id") or 0) <= parent_id
                or (
                    item.get("role") == "assistant"
                    and item.get("id") in keep_ids
                    and (item.get("parent") or 0) < parent_id
                )
            ]
            selected_history = [
                item
                for item in selected_history
                if item.get("id") != parent_id
                and (item.get("parent") or 0) != parent_id
            ]
        return selected_history + [
            {
                "role": "user",
                "content": repeated_user_message,
                "is_error": False,
            }
        ]

    def add(self, role, content, tab_uuid=None, **metadata):
        """Append one message and return its database identifier."""
        effective_tab = tab_uuid if tab_uuid is not None else self.active_tab_uuid
        message = {**MESSAGE_DEFAULTS, **metadata, "role": role, "content": content}
        message["tab_uuid"] = effective_tab or metadata.get("tab_uuid", "")
        message["created_at"] = (
            str(message.get("created_at") or "").strip() or _sql_timestamp()
        )
        _rowcount, lastrowid = self.store.execute(
            f"INSERT INTO chat_messages ({', '.join(MESSAGE_COLUMNS)}) "
            f"VALUES ({', '.join('?' for _column in MESSAGE_COLUMNS)})",
            self._stored_values(message),
        )
        return lastrowid

    def delete_last(self):
        """Remove the most recent message only when it is an unanswered request."""
        if not self.store.path().exists():
            return False
        with self.store.transaction() as connection:
            row = connection.execute(
                "SELECT id, role FROM chat_messages ORDER BY id DESC LIMIT 1"
            ).fetchone()
            if not row or row[1] != "user":
                return False
            connection.execute("DELETE FROM chat_messages WHERE id = ?", (row[0],))
        return True

    def delete_last_compacted(self):
        """Remove the most recent compacted summary message."""
        if not self.store.path().exists():
            return False
        with self.store.transaction() as connection:
            row = connection.execute(
                "SELECT id FROM chat_messages WHERE compacted = 1 ORDER BY id DESC LIMIT 1"
            ).fetchone()
            if not row:
                return False
            connection.execute("DELETE FROM chat_messages WHERE id = ?", (row[0],))
        return True

    def delete_message(self, message_id):
        """Remove one message by id."""
        if not self.store.path().exists() or not message_id:
            return False
        _rowcount, _lastrowid = self.store.execute(
            "DELETE FROM chat_messages WHERE id = ?",
            (message_id,),
        )
        return _rowcount > 0

    def delete_response(self, message_id):
        """Delete one assistant response by id."""
        if not self.store.path().exists() or not message_id:
            return False
        try:
            message_id = int(message_id)
        except (TypeError, ValueError):
            return False
        _rowcount, _lastrowid = self.store.execute(
            "DELETE FROM chat_messages WHERE id = ? AND role = 'assistant'",
            (message_id,),
        )
        return _rowcount > 0

    def update_message_content(self, message_id, content):
        """Update content for one message."""
        if not self.store.path().exists() or not message_id:
            return False
        try:
            message_id = int(message_id)
        except (TypeError, ValueError):
            return False
        rowcount, _ = self.store.execute(
            "UPDATE chat_messages SET content = ? WHERE id = ?",
            (str(content), message_id),
        )
        return rowcount > 0

    def replace_response_with_message(self, target_id, source_id):
        """Copy assistant response data from source into target, then delete source."""
        if not self.store.path().exists() or not target_id or not source_id:
            return False
        try:
            target_id = int(target_id)
            source_id = int(source_id)
        except (TypeError, ValueError):
            return False
        if target_id == source_id:
            return False
        copy_columns = [
            "content", "provider", "model_name", "response_time", "input_tokens", "output_tokens",
            "model_context_window", "saved_system_prompt_name", "system_prompt", "preview_images",
            "has_audio", "preview_media", "request_body", "weighted_history_used", "used_tools", "used_skills",
            "webpage_previews", "webpage_preview_checked", "generated_documents", "is_error",
            "created_at", "mtp_used", "speculative_type", "mtp_draft_tokens", "mtp_accepted_tokens",
            "compacted",
        ]
        select_sql = "SELECT " + ", ".join(copy_columns) + " FROM chat_messages WHERE id = ? AND role = 'assistant'"
        with self.store.transaction() as connection:
            row = connection.execute(select_sql, (source_id,)).fetchone()
            if not row:
                return False
            set_sql = ", ".join(f"{col} = ?" for col in copy_columns)
            connection.execute(
                f"UPDATE chat_messages SET {set_sql} WHERE id = ? AND role = 'assistant'",
                (*row, target_id),
            )
            connection.execute("DELETE FROM chat_messages WHERE id = ? AND role = 'assistant'", (source_id,))
        return True

    def delete_request(self, message_id):
        """Delete one user request and its linked assistant responses."""
        if not self.store.path().exists() or not message_id:
            return False
        try:
            message_id = int(message_id)
        except (TypeError, ValueError):
            return False
        with self.store.transaction() as connection:
            row = connection.execute(
                "SELECT id, role FROM chat_messages WHERE id = ?",
                (message_id,),
            ).fetchone()
            if not row or row[1] != "user":
                return False
            connection.execute(
                "DELETE FROM chat_messages WHERE role = 'assistant' AND parent = ?",
                (message_id,),
            )
            connection.execute("DELETE FROM chat_messages WHERE id = ?", (message_id,))
        return True

    def set_default_response(self, user_message_id, assistant_id):
        """Store the preferred assistant variant for a user request."""
        if not self.store.path().exists():
            return False
        rowcount, _lastrowid = self.store.execute(
            """
            UPDATE chat_messages
            SET default_response = ?
            WHERE id = ? AND role = 'user'
            """,
            (int(assistant_id or 0), int(user_message_id)),
        )
        return rowcount > 0

    def set_feedback(self, message_id, feedback):
        """Store thumbs feedback for one assistant message."""
        if not self.store.path().exists():
            return False
        value = 1 if int(feedback or 0) else 0
        rowcount, _lastrowid = self.store.execute(
            """
            UPDATE chat_messages
            SET feedback = ?
            WHERE id = ? AND role = 'assistant'
            """,
            (value, int(message_id)),
        )
        return rowcount > 0

    def set_model_quality(self, message_id, rating):
        """Store or clear one optional quality rating for an assistant message."""
        if not self.store.path().exists():
            return {"saved": False}
        value = normalize_rating(rating)
        with self.store.transaction() as connection:
            row = connection.execute(
                """
                SELECT model_name, provider, model_quality
                FROM chat_messages
                WHERE id = ? AND role = 'assistant'
                """,
                (int(message_id),),
            ).fetchone()
            if not row:
                return {"saved": False}
            previous = normalize_rating(row[2] or 0)
            effective = 0 if previous == value else value
            connection.execute(
                """
                UPDATE chat_messages
                SET model_quality = ?
                WHERE id = ? AND role = 'assistant'
                """,
                (effective, int(message_id)),
            )
        return {
            "saved": True,
            "model_name": row[0],
            "provider": row[1] or "",
            "previous": previous,
            "rating": effective,
        }

    def get_message(self, message_id):
        """Return one stored message by id, or ``None`` when absent."""
        if not self.store.path().exists():
            return None
        row = self.store.fetch(
            "SELECT id, " + ", ".join(MESSAGE_COLUMNS)
            + " FROM chat_messages WHERE id = ?",
            (int(message_id),),
            one=True,
        )
        if not row:
            return None
        message = dict(zip(("id", *MESSAGE_COLUMNS), row))
        raw_embedding = message.get("tags_embedding")
        if isinstance(raw_embedding, memoryview):
            raw_embedding = raw_embedding.tobytes()
        message["tags_embedding"] = (
            raw_embedding if isinstance(raw_embedding, (bytes, bytearray)) else b""
        )
        message["tags"] = str(message.get("tags") or "")
        return message

    def set_message_tags(self, message_id, tags, *, embedding=None):
        """Store tags and optional embedding for one assistant message."""
        if not self.store.path().exists():
            return False
        tags = str(tags or "").strip()
        params = [tags]
        sets = ["tags = ?"]
        if embedding is not None:
            if isinstance(embedding, memoryview):
                embedding = embedding.tobytes()
            if not isinstance(embedding, (bytes, bytearray)):
                embedding = b""
            sets.append("tags_embedding = ?")
            params.append(bytes(embedding))
        params.append(int(message_id))
        rowcount, _lastrowid = self.store.execute(
            f"UPDATE chat_messages SET {', '.join(sets)} WHERE id = ? AND role = 'assistant'",
            tuple(params),
        )
        return rowcount > 0

    def saved(self, operation, record_type, name=None, value=None):
        """List, read, write, or delete a named chat or system prompt."""
        table, value_column, uses_json = SAVED_RECORDS[record_type]
        if operation == "list":
            if not self.store.path().exists():
                return []
            rows = self.store.fetch(
                f"SELECT name FROM {table} ORDER BY name COLLATE NOCASE"
            )
            return [row[0] for row in rows]
        if operation == "save":
            if uses_json and isinstance(value, list):
                clean = []
                for msg in value:
                    if isinstance(msg, dict):
                        m = dict(msg)
                        m.pop("tag_status", None)
                        embedding = m.get("tags_embedding")
                        if isinstance(embedding, memoryview):
                            embedding = embedding.tobytes()
                        if isinstance(embedding, (bytes, bytearray)):
                            m["tags_embedding"] = (
                                base64.b64encode(bytes(embedding)).decode("ascii")
                                if embedding
                                else ""
                            )
                        else:
                            m["tags_embedding"] = m.get("tags_embedding") or ""
                        clean.append(m)
                    else:
                        clean.append(msg)
                value = clean
            payload = json.dumps(value, ensure_ascii=False) if uses_json else value
            self.store.execute(
                f"""
                INSERT INTO {table} (name, {value_column}) VALUES (?, ?)
                ON CONFLICT(name) DO UPDATE SET
                    {value_column} = excluded.{value_column},
                    updated_at = CURRENT_TIMESTAMP
                """,
                (name, payload),
            )
            return value
        if not self.store.path().exists():
            return False if operation == "delete" else None
        if operation == "delete":
            rowcount, _lastrowid = self.store.execute(
                f"DELETE FROM {table} WHERE name = ?",
                (name,),
            )
            return rowcount > 0
        row = self.store.fetch(
            f"SELECT {value_column} FROM {table} WHERE name = ?",
            (name,),
            one=True,
        )
        if not row:
            return None
        if not uses_json:
            return row[0]
        try:
            return json.loads(row[0])
        except (ValueError, TypeError):
            return None

    def saved_chat_summaries(self):
        """Return saved chat names and compact conversation counts."""
        if not self.store.path().exists():
            return []
        rows = self.store.fetch(
            """
            SELECT name, messages, updated_at
            FROM saved_chats
            ORDER BY updated_at DESC, name COLLATE NOCASE
            """
        )
        summaries = []
        for row in rows:
            try:
                messages = json.loads(row[1])
            except (TypeError, ValueError):
                messages = []
            messages = messages if isinstance(messages, list) else []
            summaries.append(
                {
                    "name": row[0],
                    "message_count": sum(
                        isinstance(message, dict) for message in messages
                    ),
                    "exchange_count": sum(
                        isinstance(message, dict)
                        and message.get("role") == "assistant"
                        for message in messages
                    ),
                    "updated_at": row[2] or "",
                }
            )
        return summaries

    def load(self, name):
        """Load a saved chat and upgrade any missing message timestamps."""
        messages = self.saved("get", "chat", name)
        if messages is None:
            return False
        messages, timestamps_added = _timestamp_saved_messages(messages)
        with self.store.transaction() as connection:
            if timestamps_added:
                connection.execute(
                    "UPDATE saved_chats SET messages = ? WHERE name = ?",
                    (json.dumps(messages, ensure_ascii=False), name),
                )
            self._replace(connection, messages)
        return True

    @staticmethod
    def _stored_values(message):
        values = {**MESSAGE_DEFAULTS, **message}
        values["preview_images"] = _stored_list(values["preview_images"])
        values["preview_media"] = _stored_list(values["preview_media"])
        values["used_tools"] = _stored_list(values["used_tools"])
        values["used_skills"] = _stored_list(values["used_skills"])
        values["generated_documents"] = _stored_list(
            values["generated_documents"]
        )
        values["has_audio"] = int(bool(values["has_audio"]))
        values["weighted_history_used"] = int(
            bool(values["weighted_history_used"])
        )
        values["compacted"] = int(bool(values["compacted"]))
        values["is_error"] = int(bool(values["is_error"]))
        values["mtp_used"] = int(bool(values["mtp_used"]))
        values["speculative_type"] = str(values.get("speculative_type") or "")
        values["reply_speed_cold_start"] = int(
            bool(values["reply_speed_cold_start"])
        )
        values["tags_embedding"] = _normalize_tags_embedding(values.get("tags_embedding"))
        values["tags"] = str(values.get("tags") or "")
        return tuple(values.get(column) for column in MESSAGE_COLUMNS)

    def _replace(self, connection, messages, tab_uuid=None):
        effective_tab = tab_uuid if tab_uuid is not None else self.active_tab_uuid
        if effective_tab:
            connection.execute(
                "DELETE FROM chat_messages WHERE tab_uuid = ?",
                (effective_tab,),
            )
        else:
            connection.execute("DELETE FROM chat_messages")




        user_ids = {
            int(m.get("id"))
            for m in messages
            if isinstance(m, dict)
            and m.get("role") == "user"
            and str(m.get("id") or "").strip().lstrip("-").isdigit()
            and int(m.get("id") or 0) > 0
        }
        assistant_ids = {
            int(m.get("id"))
            for m in messages
            if isinstance(m, dict)
            and m.get("role") == "assistant"
            and str(m.get("id") or "").strip().lstrip("-").isdigit()
            and int(m.get("id") or 0) > 0
        }
        last_user_id = 0
        for m in messages:
            if not isinstance(m, dict):
                continue
            role = m.get("role")
            if role == "user":
                try:
                    uid = int(m.get("id") or 0)
                except (TypeError, ValueError):
                    uid = 0
                if uid > 0:
                    last_user_id = uid
                try:
                    dr = int(m.get("default_response") or 0)
                except (TypeError, ValueError):
                    dr = 0
                if dr > 0 and dr not in assistant_ids:
                    m["default_response"] = 0
                continue
            if role == "assistant":
                try:
                    parent = int(m.get("parent") or 0)
                except (TypeError, ValueError):
                    parent = 0
                if parent not in user_ids and last_user_id > 0:
                    m["parent"] = last_user_id

        statement = (
            f"INSERT INTO chat_messages ({', '.join(MESSAGE_COLUMNS)}) "
            f"VALUES ({', '.join('?' for _column in MESSAGE_COLUMNS)})"
        )
        id_map = {}
        new_rows = []
        for message in messages:
            old_id = message.get("id")
            cursor = connection.execute(statement, self._stored_values(message))
            new_id = cursor.lastrowid
            if old_id is not None:
                try:
                    old_id_int = int(old_id)
                except (TypeError, ValueError):
                    old_id_int = 0
                if old_id_int > 0:
                    id_map[old_id_int] = new_id
            new_rows.append((new_id, message))
        for new_id, message in new_rows:
            if isinstance(message, dict):
                message["id"] = new_id
            old_parent = message.get("parent") or 0
            old_default = message.get("default_response") or 0
            try:
                old_parent = int(old_parent)
            except (TypeError, ValueError):
                old_parent = 0
            try:
                old_default = int(old_default)
            except (TypeError, ValueError):
                old_default = 0
            new_parent = id_map.get(old_parent, old_parent)
            new_default = id_map.get(old_default, old_default)
            if isinstance(message, dict):
                message["parent"] = new_parent
                message["default_response"] = new_default
            if new_parent != old_parent or new_default != old_default:
                connection.execute(
                    "UPDATE chat_messages SET parent = ?, default_response = ? WHERE id = ?",
                    (new_parent, new_default, new_id),
                )


    def tabs(self):
        rows = self.store.fetch(
            "SELECT tab_id, uuid, name, position, is_active, setup_enabled, setup_json "
            "FROM chat_tabs ORDER BY position, tab_id"
        )
        return [
            {
                "id": row[0],
                "uuid": row[1],
                "name": row[2],
                "position": row[3],
                "is_active": bool(row[4]),
                "setup_enabled": bool(row[5]),
                "setup_json": row[6] or "{}",
            }
            for row in rows
        ]

    def get_tab_setup(self, tab_uuid):
        row = self.store.fetch(
            "SELECT setup_enabled, setup_json FROM chat_tabs WHERE uuid = ?",
            (tab_uuid,),
            one=True,
        )
        if not row:
            return {"enabled": False, "settings": {}, "exists": False}
        try:
            settings = json.loads(row[1] or "{}") or {}
        except json.JSONDecodeError:
            settings = {}
        return {"enabled": bool(row[0]), "settings": settings, "exists": True}

    def save_tab_setup(self, tab_uuid, enabled, settings):
        payload = settings if isinstance(settings, dict) else {}
        setup_json = json.dumps(payload, ensure_ascii=False)
        setup_enabled = 1 if enabled else 0
        with self.store.transaction() as connection:
            cursor = connection.execute(
                "UPDATE chat_tabs SET setup_enabled = ?, setup_json = ?, updated_at = ? WHERE uuid = ?",
                (setup_enabled, setup_json, _sql_timestamp(), tab_uuid),
            )
            if cursor.rowcount == 0:
                row = connection.execute(
                    "SELECT COALESCE(MAX(position), -1) + 1 FROM chat_tabs"
                ).fetchone()
                position = int(row[0] or 0) if row else 0
                connection.execute(
                    "INSERT INTO chat_tabs (uuid, name, position, setup_enabled, setup_json, updated_at) "
                    "VALUES (?, ?, ?, ?, ?, ?)",
                    (tab_uuid, "", position, setup_enabled, setup_json, _sql_timestamp()),
                )
        return True

    def save_chat_record(self, name, messages, tab_setup=None):
        """Save a named chat with its messages and optional per-tab setup."""
        self.saved("save", "chat", name, messages)
        setup_payload = tab_setup if isinstance(tab_setup, dict) else {}
        self.store.execute(
            "UPDATE saved_chats SET tab_setup_json = ?, updated_at = CURRENT_TIMESTAMP WHERE name = ?",
            (json.dumps(setup_payload, ensure_ascii=False), name),
        )

    def saved_chat_record(self, name):
        """Return saved chat messages and per-tab setup, or None."""
        row = self.store.fetch(
            "SELECT messages, tab_setup_json FROM saved_chats WHERE name = ?",
            (name,),
            one=True,
        )
        if not row:
            return None
        try:
            messages = json.loads(row[0])
        except (ValueError, TypeError):
            messages = None
        try:
            tab_setup = json.loads(row[1] or "{}") or {}
        except (ValueError, TypeError):
            tab_setup = {}
        if not isinstance(tab_setup, dict):
            tab_setup = {}
        return {"messages": messages, "tab_setup": tab_setup}

    def active_tab(self):
        """Return the UUID marked as active, when one exists."""
        row = self.store.fetch(
            "SELECT uuid FROM chat_tabs WHERE is_active = 1 "
            "ORDER BY position, tab_id LIMIT 1",
            one=True,
        )
        return row[0] if row else ""

    def set_active_tab(self, tab_uuid):
        """Persist one tab as active and clear the flag from every other tab."""
        if not tab_uuid:
            return False
        with self.store.transaction() as connection:
            current = connection.execute(
                "SELECT uuid FROM chat_tabs WHERE uuid = ?", (tab_uuid,)
            ).fetchone()
            if not current:
                return False
            connection.execute("UPDATE chat_tabs SET is_active = 0")
            connection.execute(
                "UPDATE chat_tabs SET is_active = 1, updated_at = ? WHERE uuid = ?",
                (_sql_timestamp(), tab_uuid),
            )
        return True

    def ensure_tabs(self):
        tabs = self.tabs()
        if not tabs:
            tab_uuid = str(uuid.uuid4())
            with self.store.transaction() as connection:
                connection.execute(
                    "INSERT INTO chat_tabs (uuid, name, position) VALUES (?, ?, ?)",
                    (tab_uuid, "", 0),
                )
                connection.execute(
                    "UPDATE chat_messages SET tab_uuid = ? "
                    "WHERE tab_uuid = '' OR tab_uuid IS NULL",
                    (tab_uuid,),
                )
            return self.tabs()
        missing = [tab for tab in tabs if not tab.get("uuid")]
        if missing:
            with self.store.transaction() as connection:
                for tab in missing:
                    tab_uuid = str(uuid.uuid4())
                    connection.execute(
                        "UPDATE chat_tabs SET uuid = ? WHERE tab_id = ?",
                        (tab_uuid, tab["id"]),
                    )
                    connection.execute(
                        "UPDATE chat_messages SET tab_uuid = ? "
                        "WHERE tab_uuid = '' OR tab_uuid IS NULL",
                        (tab_uuid,),
                    )
            tabs = self.tabs()
        return tabs

    def content_tabs(self):
        """Return only tabs that own messages, pruning empty tab records."""
        tabs = self.tabs()
        with self.store.transaction() as connection:
            legacy = connection.execute(
                "SELECT 1 FROM chat_messages "
                "WHERE tab_uuid = '' OR tab_uuid IS NULL LIMIT 1"
            ).fetchone()
            if legacy:
                if not tabs:
                    tab_uuid = str(uuid.uuid4())
                    connection.execute(
                        "INSERT INTO chat_tabs (uuid, name, position) "
                        "VALUES (?, ?, ?)",
                        (tab_uuid, "", 0),
                    )
                    tabs = [
                        {"id": 0, "uuid": tab_uuid, "name": "", "position": 0}
                    ]
                connection.execute(
                    "UPDATE chat_messages SET tab_uuid = ? "
                    "WHERE tab_uuid = '' OR tab_uuid IS NULL",
                    (tabs[0]["uuid"],),
                )
            known_uuids = {tab["uuid"] for tab in tabs}
            orphan_uuids = connection.execute(
                "SELECT DISTINCT tab_uuid FROM chat_messages "
                "WHERE tab_uuid IS NOT NULL AND tab_uuid <> ''"
            ).fetchall()
            next_position = max(
                (tab["position"] for tab in tabs), default=-1
            ) + 1
            for row in orphan_uuids:
                tab_uuid = row[0]
                if tab_uuid in known_uuids:
                    continue
                connection.execute(
                    "INSERT INTO chat_tabs (uuid, name, position) VALUES (?, ?, ?)",
                    (tab_uuid, "", next_position),
                )
                known_uuids.add(tab_uuid)
                next_position += 1
            for tab in tabs:
                row = connection.execute(
                    "SELECT 1 FROM chat_messages WHERE tab_uuid = ? LIMIT 1",
                    (tab["uuid"],),
                ).fetchone()
                if not row:
                    setup_row = connection.execute(
                        "SELECT setup_enabled, setup_json FROM chat_tabs WHERE uuid = ?",
                        (tab["uuid"],),
                    ).fetchone()
                    has_setup = False
                    if setup_row:
                        setup_enabled = bool(setup_row[0])
                        setup_json = str(setup_row[1] or "{}").strip()
                        has_setup = setup_enabled or setup_json not in ("", "{}", "null")
                    if not has_setup:
                        connection.execute(
                            "DELETE FROM chat_tabs WHERE uuid = ?",
                            (tab["uuid"],),
                        )
        def _has_setup(tab_row):
            setup_json = str(tab_row.get("setup_json") or "{}").strip()
            return bool(tab_row.get("setup_enabled")) or setup_json not in ("", "{}", "null")

        content_tabs = [
            tab
            for tab in self.tabs()
            if self.messages(tab_uuid=tab["uuid"]) or _has_setup(tab)
        ]
        active_uuid = self.active_tab()
        if content_tabs and active_uuid not in {
            tab["uuid"] for tab in content_tabs
        }:
            self.set_active_tab(content_tabs[0]["uuid"])
            content_tabs = self.tabs()
        return [
            tab
            for tab in content_tabs
            if self.messages(tab_uuid=tab["uuid"]) or _has_setup(tab)
        ]

    def create_tab(self, name="", tab_uuid=None):
        tabs = self.tabs()
        position = (max((tab["position"] for tab in tabs), default=-1) + 1)
        tab_uuid = tab_uuid or str(uuid.uuid4())
        self.store.execute(
            "INSERT INTO chat_tabs (uuid, name, position) VALUES (?, ?, ?)",
            (tab_uuid, name or "", position),
        )
        return {"uuid": tab_uuid, "name": name or "", "position": position}

    def delete_tab(self, tab_uuid):
        was_active = self.active_tab() == tab_uuid
        with self.store.transaction() as connection:
            connection.execute("DELETE FROM chat_messages WHERE tab_uuid = ?", (tab_uuid,))
            connection.execute("DELETE FROM chat_tabs WHERE uuid = ?", (tab_uuid,))
        if was_active:
            remaining = self.tabs()
            if remaining:
                self.set_active_tab(remaining[0]["uuid"])

    def rename_tab(self, tab_uuid, name):
        self.store.execute(
            "UPDATE chat_tabs SET name = ?, updated_at = ? WHERE uuid = ?",
            (name or "", _sql_timestamp(), tab_uuid),
        )

    def branch_tab(self, source_tab_uuid, target_tab_uuid, keep_message_ids):
        """Copy selected messages from one tab into another tab in source order."""
        source = self.messages(tab_uuid=source_tab_uuid)
        keep = {str(item) for item in (keep_message_ids or []) if str(item).strip()}
        copied = []
        for message in source:
            message_id = str(message.get("id") or "").strip()
            if message_id and message_id in keep:
                item = dict(message)
                item.pop("id", None)
                item["tab_uuid"] = target_tab_uuid or ""
                copied.append(item)
        self.messages(copied, tab_uuid=target_tab_uuid)
        return self.messages(tab_uuid=target_tab_uuid)


CHAT_HISTORY = ChatRepository()


list_chat_messages = CHAT_HISTORY.messages
replace_chat_messages = CHAT_HISTORY.messages
clear_chat_messages = partial(CHAT_HISTORY.messages, [])
add_chat_message = CHAT_HISTORY.add
delete_last_chat_message = CHAT_HISTORY.delete_last
list_saved = partial(CHAT_HISTORY.saved, "list")
save_saved = partial(CHAT_HISTORY.saved, "save")
get_saved = partial(CHAT_HISTORY.saved, "get")
delete_saved = partial(CHAT_HISTORY.saved, "delete")
load_saved_chat = CHAT_HISTORY.load
list_saved_chats = partial(CHAT_HISTORY.saved, "list", "chat")
save_saved_chat = partial(CHAT_HISTORY.saved, "save", "chat")
get_saved_chat = partial(CHAT_HISTORY.saved, "get", "chat")
delete_saved_chat = partial(CHAT_HISTORY.saved, "delete", "chat")
list_saved_system_prompts = partial(
    CHAT_HISTORY.saved,
    "list",
    "system_prompt",
)
save_saved_system_prompt = partial(
    CHAT_HISTORY.saved,
    "save",
    "system_prompt",
)
get_saved_system_prompt = partial(
    CHAT_HISTORY.saved,
    "get",
    "system_prompt",
)
delete_saved_system_prompt = partial(
    CHAT_HISTORY.saved,
    "delete",
    "system_prompt",
)
