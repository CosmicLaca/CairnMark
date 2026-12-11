"""Persist successful contact-message delivery counts without message data."""

from models.sqlite_store import SQLiteStore

SCHEMA = """
CREATE TABLE IF NOT EXISTS contact_message_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    submission_id TEXT NOT NULL UNIQUE,
    sent_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
"""

STORE = SQLiteStore("DATABASE_PATH", schema=SCHEMA)


class ContactStatisticsRepository:
    """Record one anonymous row for each successful contact submission."""

    def __init__(self, store=None):
        self.store = store or STORE

    def record_sent(self, submission_id):
        """Record the first delivery and report whether this id was accepted."""
        with self.store.transaction() as connection:
            connection.execute("BEGIN IMMEDIATE")
            existing = connection.execute(
                "SELECT submission_id FROM contact_message_log LIMIT 1"
            ).fetchone()
            if existing is None:
                connection.execute(
                    "INSERT INTO contact_message_log (submission_id) VALUES (?)",
                    (submission_id,),
                )
                accepted = True
            else:
                accepted = existing[0] == submission_id
        return accepted, 1

    def has_sent(self):
        """Return whether the AUTOINCREMENT sequence records a sent message."""
        row = self.store.fetch(
            "SELECT COALESCE((SELECT seq FROM sqlite_sequence "
            "WHERE name = 'contact_message_log'), 0)",
            one=True,
        )
        return int(row[0]) > 0


CONTACT_STATISTICS = ContactStatisticsRepository()
