"""Persist optional model-quality ratings and their aggregate totals."""

import math

from models.sqlite_store import SQLiteStore


SCHEMA = """
CREATE TABLE IF NOT EXISTS model_quality (
    model_name TEXT PRIMARY KEY,
    votes INTEGER NOT NULL DEFAULT 0,
    rates REAL NOT NULL DEFAULT 0
);
"""

STORE = SQLiteStore("DATABASE_PATH", schema=SCHEMA)

PRIOR_MEAN = 3.5
PRIOR_WEIGHT = 3
MIN_DISPLAY_VOTES = 3


def normalize_rating(value):
    """Return a rating in half-star steps from 0 (unrated) to 5."""
    try:
        rating = float(value)
    except (TypeError, ValueError) as error:
        raise ValueError("Rating must be a number.") from error
    if not math.isfinite(rating):
        raise ValueError("Rating must be a finite number.")
    half_steps = round(rating * 2)
    if half_steps < 0 or half_steps > 10 or abs(rating * 2 - half_steps) > 1e-9:
        raise ValueError("Rating must be between 0 and 5 in half-star steps.")
    return half_steps / 2


def quality_level(score):
    """Return the fixed absolute quality label for a weighted score."""
    if score >= 4.5:
        return "excellent"
    if score >= 3.5:
        return "good"
    if score >= 2.5:
        return "mixed"
    return "poor"


def weighted_quality(votes, rates):
    """Return the Bayesian-smoothed quality score for aggregate totals."""
    votes = max(0, int(votes or 0))
    rates = max(0.0, float(rates or 0.0))
    if votes <= 0:
        return 0.0
    return ((PRIOR_WEIGHT * PRIOR_MEAN) + rates) / (PRIOR_WEIGHT + votes)


class ModelQualityRepository:
    """Store cumulative quality totals and one optional rating per response."""

    def __init__(self, store=STORE):
        self.store = store

    @staticmethod
    def model_key(provider, model_name=None, profile_key=None):
        """Build a stable model key."""
        provider = str(provider or "").strip()
        model_name = "" if model_name is None else str(model_name or "").strip()
        if model_name is None:
            key = provider
        elif provider and model_name:
            key = f"{provider}::{model_name}"
        else:
            key = model_name or provider
        profile_key = str(profile_key or "").strip()
        if key and profile_key:
            key = f"{key}::{profile_key}"
        return key

    @staticmethod
    def _normalize_key(model_name, provider=None, profile_key=None):
        if provider is not None:
            return ModelQualityRepository.model_key(provider, model_name, profile_key)
        return str(model_name or "").strip()

    def clear_all(self):
        with self.store.transaction() as connection:
            connection.execute("DELETE FROM model_quality")

    def apply(self, model_name, previous, rating, provider=None, profile_key=None):
        """Move one response's rating from its previous value to a new value."""
        model_key = self._normalize_key(model_name, provider, profile_key)
        if not model_key:
            raise ValueError("Model name is required.")
        before = normalize_rating(previous)
        after = normalize_rating(rating)
        legacy_key = ""
        if provider is not None:
            legacy_key = str(model_name or "").strip()
            if legacy_key == model_key:
                legacy_key = ""
        if before == after:
            return self.for_model(model_key)
        vote_delta = (1 if after > 0 else 0) - (1 if before > 0 else 0)
        rate_delta = round(after - before, 6)
        with self.store.transaction() as connection:
            if legacy_key:
                legacy = connection.execute(
                    "SELECT votes, rates FROM model_quality WHERE model_name = ?",
                    (legacy_key,),
                ).fetchone()
                if legacy:
                    connection.execute(
                        "DELETE FROM model_quality WHERE model_name = ?",
                        (legacy_key,),
                    )
                    connection.execute(
                        """
                        INSERT INTO model_quality (model_name, votes, rates)
                        VALUES (?, ?, ?)
                        ON CONFLICT(model_name) DO UPDATE SET
                            votes = MAX(0, model_quality.votes + excluded.votes),
                            rates = MAX(0, model_quality.rates + excluded.rates)
                        """,
                        (model_key, int(legacy[0] or 0), float(legacy[1] or 0.0)),
                    )
            connection.execute(
                """
                INSERT INTO model_quality (model_name, votes, rates)
                VALUES (?, ?, ?)
                ON CONFLICT(model_name) DO UPDATE SET
                    votes = MAX(0, model_quality.votes + excluded.votes),
                    rates = MAX(0, model_quality.rates + excluded.rates)
                """,
                (model_key, vote_delta, rate_delta),
            )
            connection.execute(
                """
                UPDATE model_quality
                SET votes = 0, rates = 0
                WHERE model_name = ? AND (votes <= 0 OR rates <= 0)
                """,
                (model_key,),
            )
        return self.for_model(model_key)

    def for_model(self, model_name, provider=None, profile_key=None):
        """Return aggregate quality display data for one model."""
        key = self._normalize_key(model_name, provider, profile_key)
        if not key or not self.store.path().exists():
            return None
        row = self.store.fetch(
            "SELECT model_name, votes, rates FROM model_quality WHERE model_name = ?",
            (key,),
            one=True,
        )
        if not row:
            return None
        votes = int(row[1] or 0)
        rates = float(row[2] or 0.0)
        if votes <= 0:
            return None
        score = weighted_quality(votes, rates)
        level = quality_level(score) if votes >= MIN_DISPLAY_VOTES else ""
        return {
            "model_name": row[0],
            "votes": votes,
            "rates": rates,
            "average": rates / votes,
            "quality_score": score,
            "quality_level": level,
        }


MODEL_QUALITY = ModelQualityRepository()
