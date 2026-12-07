"""Shared SQLite connection, query, and schema lifecycle support."""

import sqlite3
from contextlib import contextmanager
from pathlib import Path

from flask import current_app

from config import PROJECT_ROOT


class SQLiteStore:
    """Open one configured SQLite database and keep its schema current."""

    def __init__(
        self,
        config_key,
        *,
        schema="",
        columns=None,
        migrate=None,
        default_path=None,
        row_factory=None,
    ):
        self.config_key = config_key
        self.schema = schema
        self.columns = columns or {}
        self.migrate = migrate
        self.default_path = default_path
        self.row_factory = row_factory
        self._database_identity = None

    def path(self, config=None):
        """Resolve this store's configured path against the project root."""
        if config is None:
            config = current_app.config
        configured = config.get(self.config_key) or self.default_path
        if configured is None:
            raise KeyError(f"Missing database configuration: {self.config_key}")
        path = Path(configured)
        return path if path.is_absolute() else PROJECT_ROOT / path

    def connect(self):
        """Open the database and rebuild its schema if the file disappeared."""
        path = self.path()
        identity = self._identity(path)
        return self._open(
            path,
            initialize=identity is None or identity != self._database_identity,
        )

    def fetch(self, statement, parameters=(), *, one=False):
        """Run a read query and return one row or every matching row."""
        with self.transaction(commit=False) as connection:
            cursor = connection.execute(statement, parameters)
            return cursor.fetchone() if one else cursor.fetchall()

    def execute(self, statement, parameters=(), *, many=False):
        """Commit one write and return its ``(rowcount, lastrowid)`` values."""
        with self.transaction() as connection:
            operation = connection.executemany if many else connection.execute
            cursor = operation(statement, parameters)
            return cursor.rowcount, cursor.lastrowid

    @contextmanager
    def transaction(self, *, commit=True):
        """Yield a connection and consistently commit, roll back, and close it."""
        connection = self.connect()
        try:
            yield connection
            if commit:
                connection.commit()
        except Exception:
            connection.rollback()
            raise
        finally:
            connection.close()

    def configure(self, app, *, create=True):
        """Normalize the application path and optionally create the schema."""
        path = self.path(app.config)
        app.config[self.config_key] = str(path)
        if create or path.exists():
            connection = self._open(path, initialize=True)
            connection.close()

    def _open(self, path, *, initialize=False):
        path.parent.mkdir(parents=True, exist_ok=True)
        connection = sqlite3.connect(path, timeout=5)
        connection.execute("PRAGMA busy_timeout = 5000")
        connection.execute("PRAGMA foreign_keys = ON")
        connection.execute("PRAGMA secure_delete = ON")
        connection.execute("PRAGMA trusted_schema = OFF")
        if self.row_factory is not None:
            connection.row_factory = self.row_factory
        try:
            if initialize:
                connection.execute("PRAGMA journal_mode = WAL")
                connection.execute("PRAGMA synchronous = NORMAL")
                if self.schema:
                    connection.executescript(self.schema)
                for table, columns in self.columns.items():
                    existing = {
                        row[1]
                        for row in connection.execute(
                            f"PRAGMA table_info({table})"
                        )
                    }
                    for column, definition in columns.items():
                        if column not in existing:
                            connection.execute(
                                f"ALTER TABLE {table} "
                                f"ADD COLUMN {column} {definition}"
                            )
                if self.migrate is not None:
                    self.migrate(connection)
                connection.commit()
                self._database_identity = self._identity(path)
        except Exception:
            connection.close()
            raise
        return connection

    @staticmethod
    def _identity(path):
        try:
            metadata = path.stat()
        except OSError:
            return None
        inode = getattr(metadata, "st_ino", 0)
        return (
            getattr(metadata, "st_dev", 0),
            inode or getattr(metadata, "st_ctime_ns", 0),
        )
