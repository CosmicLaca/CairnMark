"""Persist cumulative successful response timings by provider and model."""

import math
import sqlite3
import statistics

from models.sqlite_store import SQLiteStore


SCHEMA = """
CREATE TABLE IF NOT EXISTS avg_speed (
    model_name TEXT PRIMARY KEY,
    response_time REAL NOT NULL DEFAULT 0,
    responses INTEGER NOT NULL DEFAULT 0,
    output_tokens INTEGER NOT NULL DEFAULT 0
);
"""

STORE = SQLiteStore(
    "DATABASE_PATH",
    schema=SCHEMA,
    columns={
        "avg_speed": {
            "output_tokens": "INTEGER NOT NULL DEFAULT 0",
        }
    },
    row_factory=sqlite3.Row,
)


MIN_OUTPUT_TOKENS = 1000
MIN_ELIGIBLE_MODELS = 3


def speed_tier(median_ratio):
    """Return the display tier for a model relative to the eligible median."""
    if median_ratio >= 2.0:
        return "very-fast"
    if median_ratio >= 1.3:
        return "fast"
    if median_ratio >= 0.77:
        return "average"
    if median_ratio >= 0.5:
        return "slow"
    return "very-slow"


class AverageSpeedRepository:
    """Store totals and derive median-relative response-speed statistics."""

    def __init__(self, store=STORE):
        self.store = store

    @staticmethod
    def model_key(provider, model_name, profile_key=None):
        """Build the stable provider-qualified model key."""
        provider = str(provider or "").strip()
        model_name = str(model_name or "").strip()
        if not provider or not model_name:
            raise ValueError("Provider and model name are required.")
        key = f"{provider}::{model_name}"
        profile_key = str(profile_key or "").strip()
        if profile_key:
            key = f"{key}::{profile_key}"
        return key

    def clear_all(self):
        with self.store.transaction() as connection:
            connection.execute("DELETE FROM avg_speed")

    def record(self, provider, model_name, response_time, output_tokens, profile_key=None):
        """Add one completed response and return its current speed metadata."""
        model_key = self.model_key(provider, model_name, profile_key)
        elapsed = float(response_time)
        tokens = int(output_tokens or 0)
        if not math.isfinite(elapsed) or elapsed < 0:
            raise ValueError("Response time must be a non-negative number.")
        if elapsed == 0 or tokens <= 0:
            return self.for_model(provider, model_name)
        with self.store.transaction() as connection:
            connection.execute(
                """
                INSERT INTO avg_speed (
                    model_name, response_time, responses, output_tokens
                )
                VALUES (?, ?, 1, ?)
                ON CONFLICT(model_name) DO UPDATE SET
                    response_time = avg_speed.response_time + excluded.response_time,
                    responses = avg_speed.responses + 1,
                    output_tokens = avg_speed.output_tokens + excluded.output_tokens
                """,
                (model_key, elapsed, tokens),
            )
        return self.for_model(provider, model_name)

    def statistics(self):
        """Return speed metadata for models eligible for median comparison."""
        rows = self.store.fetch(
            """
            SELECT model_name, response_time, responses, output_tokens
            FROM avg_speed
            WHERE responses > 0 AND response_time > 0 AND output_tokens > 0
            """
        )
        eligible = []
        for row in rows:
            output_tokens = int(row["output_tokens"])
            response_time = float(row["response_time"])
            if output_tokens < MIN_OUTPUT_TOKENS or response_time <= 0:
                continue
            eligible.append(
                {
                    "model_name": row["model_name"],
                    "responses": int(row["responses"]),
                    "tokens_per_second": output_tokens / response_time,
                }
            )
        if len(eligible) < MIN_ELIGIBLE_MODELS:
            return {}
        median_speed = statistics.median(
            item["tokens_per_second"] for item in eligible
        )
        if median_speed <= 0:
            return {}
        results = {}
        for item in eligible:
            ratio = item["tokens_per_second"] / median_speed
            results[item["model_name"]] = {
                "average_tokens_per_second": item["tokens_per_second"],
                "median_ratio": ratio,
                "speed_tier": speed_tier(ratio),
                "responses": item["responses"],
            }
        return results

    def reply_meter(
        self,
        provider,
        model_name,
        response_time,
        output_tokens,
        *,
        used_tools=None,
        is_error=False,
        cold_start=False,
        subtract_current=False,
        profile_key=None,
    ):
        """Return per-reply speed meter data relative to this model's usual speed."""
        if is_error:
            return {}
        elapsed = float(response_time or 0)
        tokens = int(output_tokens or 0)
        if not math.isfinite(elapsed) or elapsed <= 0 or tokens < 30:
            return {}
        if used_tools:
            return {}

        reply_tps = tokens / elapsed
        model_key = self.model_key(provider, model_name, profile_key)
        rows = self.store.fetch(
            """
            SELECT model_name, response_time, responses, output_tokens
            FROM avg_speed
            WHERE responses > 0 AND response_time > 0 AND output_tokens > 0
            """
        )

        own = None
        eligible_speeds = []
        for row in rows:
            row_tokens = int(row["output_tokens"])
            row_time = float(row["response_time"])
            if row_tokens < MIN_OUTPUT_TOKENS or row_time <= 0:
                continue
            speed = row_tokens / row_time
            eligible_speeds.append(speed)
            if row["model_name"] == model_key:
                own = {
                    "output_tokens": row_tokens,
                    "response_time": row_time,
                }

        reference_tps = 0.0
        basis = ""
        if own is not None:
            prev_tokens = own["output_tokens"]
            prev_time = own["response_time"]
            if subtract_current:
                prev_tokens -= tokens
                prev_time -= elapsed
            if prev_tokens >= MIN_OUTPUT_TOKENS and prev_time > 0:
                reference_tps = prev_tokens / prev_time
                basis = "model"

        if not basis:
            if len(eligible_speeds) >= MIN_ELIGIBLE_MODELS:
                reference_tps = float(statistics.median(eligible_speeds))
                basis = "median" if reference_tps > 0 else ""

        if not basis or reference_tps <= 0:
            return {
                "reply_speed_tps": reply_tps,
                "reply_speed_ref_tps": 0.0,
                "reply_speed_ratio": 0.0,
                "reply_speed_basis": "",
                "reply_speed_cold_start": bool(cold_start),
            }

        ratio = reply_tps / reference_tps
        return {
            "reply_speed_tps": reply_tps,
            "reply_speed_ref_tps": reference_tps,
            "reply_speed_ratio": ratio,
            "reply_speed_basis": basis,
            "reply_speed_cold_start": bool(cold_start and ratio < 0.5),
        }

    def for_model(self, provider, model_name, profile_key=None):
        """Return current metadata for one model, if samples exist."""
        return self.statistics().get(self.model_key(provider, model_name, profile_key))


AVERAGE_SPEEDS = AverageSpeedRepository()
