"""Read the encrypted Web3Forms credential from the startup database."""

import sqlite3
from pathlib import Path

from cryptography.fernet import Fernet, InvalidToken

from config import PROJECT_ROOT
from models.sqlite_store import SQLiteStore


class ContactCredentialError(RuntimeError):
    """Raised when the contact credential cannot be read or decrypted."""


STORE = SQLiteStore(
    "CONTACT_DATABASE_PATH",
    default_path=PROJECT_ROOT / "instance" / "start.db",
)


class ContactCredentialRepository:
    """Load the single encrypted access token without exposing stored data."""

    def __init__(self, store=None):
        self.store = store or STORE

    def access_token(self):
        """Return the decrypted Web3Forms access token."""
        database_path = Path(self.store.path())
        if not database_path.is_file():
            raise ContactCredentialError("Contact delivery is not configured.")
        try:
            rows = self.store.fetch("SELECT data FROM start")
        except sqlite3.Error as error:
            raise ContactCredentialError(
                "Contact delivery configuration is unavailable."
            ) from error
        if len(rows) != 1 or not rows[0] or not rows[0][0]:
            raise ContactCredentialError(
                "Contact delivery configuration is invalid."
            )
        try:
            key_text, encrypted_token = str(rows[0][0]).split("||", 1)
            token = Fernet(key_text.encode("ascii")).decrypt(
                encrypted_token.encode("ascii")
            )
            decrypted = token.decode("utf-8").strip()
        except (InvalidToken, UnicodeError, ValueError) as error:
            raise ContactCredentialError(
                "Contact delivery configuration cannot be decrypted."
            ) from error
        if not decrypted:
            raise ContactCredentialError(
                "Contact delivery configuration is empty."
            )
        return decrypted


CONTACT_CREDENTIALS = ContactCredentialRepository()
