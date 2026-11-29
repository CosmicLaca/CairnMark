"""SQLite persistence for chat-scoped local media and external links."""

import re

from config import PROJECT_ROOT
from models.sqlite_store import SQLiteStore


TRAILING_PERCENT_ENCODING = re.compile(r"(?:%[0-9A-F]{2})+$", re.IGNORECASE)
FILE_PERCENT_POSTFIX = re.compile(
    r"(\.(?:avif|bmp|gif|jpe?g|png|svg|tiff?|webp|aac|flac|m4a|mp3|ogg|"
    r"opus|wav|avi|m4v|mkv|mov|mp4|webm|csv|docx?|xlsx?|pdf|pptx?|txt|zip))%.*$",
    re.IGNORECASE,
)


def normalize_external_locator(value):
    """Clean trailing encoded or Markdown punctuation from an external URL."""
    locator = str(value or "").strip().rstrip("`.,;:!?)]}")
    locator = FILE_PERCENT_POSTFIX.sub(r"\1", locator)
    return TRAILING_PERCENT_ENCODING.sub("", locator)


MEDIA_SCHEMA = """
CREATE TABLE IF NOT EXISTS media_items (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    source TEXT NOT NULL CHECK (source IN ('preview', 'generated', 'external')),
    locator TEXT NOT NULL,
    name TEXT NOT NULL,
    category TEXT NOT NULL CHECK (
        category IN ('image', 'audio', 'video', 'document', 'external')
    ),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(source, locator)
);

CREATE TABLE IF NOT EXISTS media_references (
    media_id INTEGER NOT NULL,
    scope_type TEXT NOT NULL CHECK (scope_type IN ('active', 'saved')),
    scope_name TEXT NOT NULL DEFAULT '',
    tab_uuid TEXT NOT NULL DEFAULT '',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (media_id, scope_type, scope_name, tab_uuid)
);

CREATE TABLE IF NOT EXISTS media_metadata (
    key TEXT PRIMARY KEY,
    value TEXT NOT NULL
);

"""


def migrate_media_references(connection):
    """Add tab ownership to media references created by older releases."""
    columns = {
        row[1] for row in connection.execute("PRAGMA table_info(media_references)")
    }
    if "tab_uuid" not in columns:
        connection.executescript("""
        CREATE TABLE media_references_new (
            media_id INTEGER NOT NULL,
            scope_type TEXT NOT NULL CHECK (scope_type IN ('active', 'saved')),
            scope_name TEXT NOT NULL DEFAULT '',
            tab_uuid TEXT NOT NULL DEFAULT '',
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
            PRIMARY KEY (media_id, scope_type, scope_name, tab_uuid)
        );
        INSERT INTO media_references_new
            (media_id, scope_type, scope_name, created_at)
        SELECT media_id, scope_type, scope_name, created_at
        FROM media_references;
        DROP TABLE media_references;
        ALTER TABLE media_references_new RENAME TO media_references;
        """)
    connection.execute(
        "CREATE INDEX IF NOT EXISTS media_references_scope "
        "ON media_references(scope_type, scope_name, tab_uuid)"
    )


MEDIA_STORE = SQLiteStore(
    "MEDIA_DATABASE_PATH",
    default_path=PROJECT_ROOT / "instance" / "media.db",
    schema=MEDIA_SCHEMA,
    migrate=migrate_media_references,
)


class MediaRepository:
    """Store canonical media items and references from active or saved chats."""

    def __init__(self, store=MEDIA_STORE):
        self.store = store

    @staticmethod
    def _scope(scope_type, scope_name="", tab_uuid=None):
        if scope_type not in {"active", "saved"}:
            raise ValueError("Media scope must be active or saved.")
        if scope_type == "active":
            return scope_type, "", (str(tab_uuid) if tab_uuid is not None else None)
        return scope_type, str(scope_name or ""), ""

    @staticmethod
    def _reference_where(scope_type, scope_name, tab_uuid):
        clause = "reference.scope_type = ? AND reference.scope_name = ?"
        params = [scope_type, scope_name]
        if scope_type == "active" and tab_uuid is not None:
            clause += " AND reference.tab_uuid = ?"
            params.append(tab_uuid)
        return clause, params

    @staticmethod
    def _record(item):
        source = str(item.get("source") or "").strip()
        locator = str(item.get("locator") or "").strip()
        name = str(item.get("name") or locator).strip()
        category = str(item.get("category") or "document").strip()
        if source not in {"preview", "generated", "external"}:
            return None
        if source == "external":
            locator = normalize_external_locator(locator)
            name = locator
            category = "external"
        if not locator or not name:
            return None
        if category not in {"image", "audio", "video", "document", "external"}:
            category = "document"
        return source, locator, name, category

    def list(self, scope_type="active", scope_name="", tab_uuid=None):
        """Return media records referenced by one chat scope or tab."""
        scope_type, scope_name, tab_uuid = self._scope(
            scope_type, scope_name, tab_uuid
        )
        if not self.store.path().exists():
            return []
        clause, params = self._reference_where(
            scope_type, scope_name, tab_uuid
        )
        rows = self.store.fetch(
            f"""
            SELECT item.source, item.locator, item.name, item.category
            FROM media_references AS reference
            JOIN media_items AS item ON item.id = reference.media_id
            WHERE {clause}
            ORDER BY item.id
            """,
            tuple(params),
        )
        return [
            {
                "source": row[0],
                "locator": row[1],
                "name": row[2],
                "category": row[3],
            }
            for row in rows
        ]

    def add(self, records, scope_type="active", scope_name="", tab_uuid=None):
        """Add media references to one chat or tab without replacing others."""
        scope_type, scope_name, tab_uuid = self._scope(
            scope_type, scope_name, tab_uuid
        )
        normalized = [self._record(item) for item in records or []]
        normalized = [item for item in normalized if item is not None]
        if not normalized:
            return
        with self.store.transaction() as connection:
            self._add(connection, normalized, scope_type, scope_name, tab_uuid or "")

    def replace(
        self, records, scope_type="active", scope_name="", tab_uuid=None
    ):
        """Replace one chat's or tab's references and return orphaned previews."""
        scope_type, scope_name, tab_uuid = self._scope(
            scope_type, scope_name, tab_uuid
        )
        normalized = [self._record(item) for item in records or []]
        normalized = [item for item in normalized if item is not None]
        clause, params = self._reference_where(
            scope_type, scope_name, tab_uuid
        )
        with self.store.transaction() as connection:
            previous = connection.execute(
                f"""
                SELECT item.id, item.source, item.locator
                FROM media_references AS reference
                JOIN media_items AS item ON item.id = reference.media_id
                WHERE {clause}
                """,
                tuple(params),
            ).fetchall()
            delete_clause, delete_params = clause.replace("reference.", ""), params
            connection.execute(
                f"DELETE FROM media_references WHERE {delete_clause}",
                tuple(delete_params),
            )
            self._add(
                connection, normalized, scope_type, scope_name, tab_uuid or ""
            )
            orphaned_previews = []
            for media_id, source, locator in previous:
                reference = connection.execute(
                    "SELECT 1 FROM media_references WHERE media_id = ? LIMIT 1",
                    (media_id,),
                ).fetchone()
                if reference:
                    continue
                if source == "preview":
                    orphaned_previews.append(locator)
                connection.execute("DELETE FROM media_items WHERE id = ?", (media_id,))
        return orphaned_previews

    def copy(
        self,
        source_type,
        source_name,
        target_type,
        target_name,
        source_tab_uuid=None,
        target_tab_uuid=None,
    ):
        """Copy references between chat scopes, preserving tab ownership."""
        return self.replace(
            self.list(source_type, source_name, source_tab_uuid),
            target_type,
            target_name,
            target_tab_uuid,
        )

    def delete(self, scope_type="active", scope_name="", tab_uuid=None):
        """Delete one chat's or tab's references and return orphaned previews."""
        return self.replace([], scope_type, scope_name, tab_uuid)

    @staticmethod
    def _add(connection, records, scope_type, scope_name, tab_uuid=""):
        for source, locator, name, category in records:
            connection.execute(
                """
                INSERT INTO media_items (source, locator, name, category)
                VALUES (?, ?, ?, ?)
                ON CONFLICT(source, locator) DO UPDATE SET
                    name = excluded.name,
                    category = excluded.category
                """,
                (source, locator, name, category),
            )
            media_id = connection.execute(
                "SELECT id FROM media_items WHERE source = ? AND locator = ?",
                (source, locator),
            ).fetchone()[0]
            connection.execute(
                """
                INSERT OR IGNORE INTO media_references
                    (media_id, scope_type, scope_name, tab_uuid)
                VALUES (?, ?, ?, ?)
                """,
                (media_id, scope_type, scope_name, tab_uuid),
            )

    def has_legacy_active_tabs(self):
        """Report whether active references still need a tab assignment."""
        if not self.store.path().exists():
            return False
        row = self.store.fetch(
            """
            SELECT 1 FROM media_references
            WHERE scope_type = 'active' AND tab_uuid = '' LIMIT 1
            """,
            one=True,
        )
        return row is not None

    def assign_legacy_active_tabs(self, mapping, default_uuid=""):
        """Attach legacy active references to the tab that owns their file."""
        if not self.has_legacy_active_tabs():
            return
        with self.store.transaction() as connection:
            rows = connection.execute(
                """
                SELECT reference.media_id, item.source, item.locator
                FROM media_references AS reference
                JOIN media_items AS item ON item.id = reference.media_id
                WHERE reference.scope_type = 'active'
                  AND reference.scope_name = ''
                  AND reference.tab_uuid = ''
                """
            ).fetchall()
            for media_id, source, locator in rows:
                tab_uuid = mapping.get((source, locator), default_uuid)
                connection.execute(
                    """
                    UPDATE media_references SET tab_uuid = ?
                    WHERE media_id = ? AND scope_type = 'active'
                      AND scope_name = '' AND tab_uuid = ''
                    """,
                    (tab_uuid, media_id),
                )

    def metadata(self, key, value=None):
        """Read a metadata value, or persist it when value is supplied."""
        if value is not None:
            self.store.execute(
                """
                INSERT INTO media_metadata (key, value) VALUES (?, ?)
                ON CONFLICT(key) DO UPDATE SET value = excluded.value
                """,
                (key, str(value)),
            )
            return str(value)
        if not self.store.path().exists():
            return None
        row = self.store.fetch(
            "SELECT value FROM media_metadata WHERE key = ?",
            (key,),
            one=True,
        )
        return row[0] if row else None


MEDIA = MediaRepository()
