"""Read-only aggregation for the CairnMark homepage dashboard."""

import math
from collections import defaultdict
from datetime import datetime
from statistics import mean

from flask import current_app

from models.benchmark_metadata import BENCHMARK_METADATA
from models.chat_storage import CHAT_HISTORY
from services.benchmark_categories import UNCATEGORIZED
from services.benchmark_documents import BenchmarkRepository, iter_benchmark_items
from services.model_providers import ModelProviderService
from services.provider_setup import provider_setup_cards


class HomeDashboardService:
    """Compose concise application activity summaries without changing state."""

    def __init__(
        self,
        provider_service=None,
        benchmark_repository=None,
        metadata_repository=None,
        chat_repository=None,
    ):
        self.providers = provider_service or ModelProviderService()
        self.benchmarks = benchmark_repository or BenchmarkRepository()
        self.metadata = metadata_repository or BENCHMARK_METADATA
        self.chats = chat_repository or CHAT_HISTORY

    def context(self):
        """Return the complete homepage presentation context."""
        return {
            "home_models": self._model_summary(),
            "home_chats": self._chat_summary(),
            "home_benchmarks": self._benchmark_summary(),
        }

    def _model_summary(self):
        active_models = self.providers.active_models()
        active_by_provider = defaultdict(list)
        for model in active_models:
            active_by_provider[model["provider"]].append(model)

        cards = provider_setup_cards(self.providers)
        rows = []
        cli_available = []
        for card in cards:
            provider = card["name"]
            active = active_by_provider.get(provider, [])
            total = max(int(card["summary"]["total"]), len(active))
            enabled = max(int(card["summary"]["enabled"]), len(active))
            if card["cli_runtime"]:
                try:
                    if self.providers.cli_runtime.is_available(provider):
                        cli_available.append(card["title"])
                except OSError:
                    pass
            if total or card["summary"]["total"] or card.get("model_name") != "Setup required":
                rows.append(
                    {
                        "name": provider,
                        "label": card["title"],
                        "kind": card["kind"],
                        "total": total,
                        "enabled": enabled,
                        "active": len(active),
                    }
                )

        fastest = self._rank_models(
            active_models,
            "average_tokens_per_second",
        )
        highest_quality = self._rank_models(active_models, "quality_score")
        return {
            "supported_provider_count": len(cards),
            "configured_provider_count": len(rows),
            "providers": rows,
            "total_models": sum(row["total"] for row in rows),
            "active_models": len(active_models),
            "fastest": fastest,
            "highest_quality": highest_quality,
            "cli_available": cli_available,
        }

    @staticmethod
    def _rank_models(models, metric, limit=3):
        """Return the strongest models for one measured metric."""
        candidates = []
        for model in models:
            value = model.get(metric)
            if isinstance(value, (int, float)) and math.isfinite(value) and value > 0:
                candidates.append((float(value), model))
        candidates.sort(key=lambda item: (-item[0], item[1]["label"].casefold()))
        ranked = []
        for value, model in candidates[:limit]:
            entry = {
                "label": model["label"],
                "value": round(value, 2),
                "samples": int(
                    model.get("responses", 0) or 0
                    if metric == "average_tokens_per_second"
                    else model.get("quality_votes", 0) or 0
                ),
            }
            if metric == "average_tokens_per_second":
                entry["speed_tier"] = model.get("speed_tier", "")
                entry["median_ratio"] = round(
                    float(model.get("median_ratio", 0) or 0),
                    2,
                )
            else:
                star_value = min(
                    5.0,
                    max(0.0, math.floor(value * 2 + 0.5) / 2),
                )
                entry["star_value"] = star_value
                half_steps = int(star_value * 2)
                entry["star_states"] = [
                    "full"
                    if index * 2 + 2 <= half_steps
                    else "half"
                    if index * 2 + 1 <= half_steps
                    else "empty"
                    for index in range(5)
                ]
            ranked.append(entry)
        return ranked

    def _chat_summary(self):
        summaries = self.chats.saved_chat_summaries()
        return {
            "count": len(summaries),
            "total_exchanges": sum(chat["exchange_count"] for chat in summaries),
            "items": summaries,
        }

    def _benchmark_summary(self):
        filenames = self.benchmarks.list_files()
        metadata = self.metadata.for_files(filenames)
        entries = []
        category_counts = defaultdict(int)
        topic_counts = defaultdict(int)
        totals = {
            "questions": 0,
            "answers": 0,
            "evaluated_answers": 0,
            "pending_measurement": 0,
            "pending_evaluation": 0,
        }

        for filename in filenames:
            try:
                content = self.benchmarks.load(filename)
                modified_at = self.benchmarks.modified_at(filename)
            except (OSError, ValueError):
                current_app.logger.warning(
                    "Skipping unreadable benchmark %s on the homepage",
                    filename,
                )
                continue
            file_metadata = metadata.get(filename) or {}
            category = file_metadata.get("category") or UNCATEGORIZED
            item_summary = self._summarize_items(content)
            category_counts[category] += item_summary["questions"]
            for topic, count in item_summary["topic_counts"].items():
                topic_counts[topic] += count
            for key in totals:
                totals[key] += item_summary[key]
            entries.append(
                {
                    "filename": filename,
                    "category": category,
                    "difficulty": file_metadata.get("difficulty") or "Unknown",
                    "modified_at": modified_at,
                    "modified_label": datetime.fromtimestamp(modified_at).strftime(
                        "%Y-%m-%d %H:%M"
                    ),
                    "topics": list(item_summary["topic_counts"]),
                    "questions": item_summary["questions"],
                    "answers": item_summary["answers"],
                    "evaluated_answers": item_summary["evaluated_answers"],
                    "pending_measurement": item_summary["pending_measurement"],
                    "pending_evaluation": item_summary["pending_evaluation"],
                    "chart": self._chart_summary(content),
                }
            )

        entries.sort(key=lambda entry: entry["modified_at"], reverse=True)
        charts = [entry for entry in entries if entry["chart"]][:2]
        primary_action, workflow_actions = self._workflow_state(
            len(entries), totals
        )
        return {
            "file_count": len(entries),
            **totals,
            "categories": self._rank_counts(category_counts),
            "topics": self._rank_counts(topic_counts),
            "recent": entries[:5],
            "charts": charts,
            "primary_action": primary_action,
            "workflow_actions": workflow_actions,
        }

    @staticmethod
    def _workflow_state(file_count, totals):
        """Return the primary and available benchmark workflow actions."""
        if not file_count or not totals["questions"]:
            return "create", ["create"]
        actions = []
        if totals["pending_measurement"]:
            actions.append("run")
        if totals["pending_evaluation"]:
            actions.append("evaluate")
        if totals["evaluated_answers"]:
            actions.append("results")
        if totals["pending_evaluation"]:
            return "evaluate", actions
        if totals["pending_measurement"]:
            return "run", actions
        if totals["evaluated_answers"]:
            return "results", actions
        return "create", ["create"]

    @staticmethod
    def _rank_counts(counts):
        return [
            {"name": name, "count": count}
            for name, count in sorted(
                counts.items(),
                key=lambda item: (-item[1], item[0].casefold()),
            )
        ]

    @staticmethod
    def _summarize_items(content):
        topic_counts = defaultdict(int)
        questions = 0
        answers = 0
        evaluated_answers = 0
        pending_measurement = 0
        pending_evaluation = 0
        for topic, item in iter_benchmark_items(content):
            questions += 1
            topic_counts[topic] += 1
            item_answers = [
                answer
                for answer in item.get("answers", [])
                if isinstance(answer, dict) and answer.get("model_answer")
            ]
            answers += len(item_answers)
            evaluated_answers += sum("score" in answer for answer in item_answers)
            if not item_answers:
                pending_measurement += 1
            pending_evaluation += sum("score" not in answer for answer in item_answers)
        return {
            "questions": questions,
            "answers": answers,
            "evaluated_answers": evaluated_answers,
            "pending_measurement": pending_measurement,
            "pending_evaluation": pending_evaluation,
            "topic_counts": dict(topic_counts),
        }

    @staticmethod
    def _chart_summary(content):
        model_values = defaultdict(lambda: {"scores": [], "times": []})
        for _topic, item in iter_benchmark_items(content):
            for answer in item.get("answers", []):
                if not isinstance(answer, dict):
                    continue
                model = str(answer.get("model_name") or "").strip()
                if not model or not answer.get("model_answer"):
                    continue
                score = answer.get("score")
                if (
                    isinstance(score, (int, float))
                    and not isinstance(score, bool)
                    and math.isfinite(score)
                ):
                    model_values[model]["scores"].append(float(score))
                response_time = answer.get(
                    "response_time",
                    answer.get("reponse_time"),
                )
                if (
                    isinstance(response_time, (int, float))
                    and not isinstance(response_time, bool)
                    and math.isfinite(response_time)
                    and response_time > 0
                ):
                    model_values[model]["times"].append(float(response_time))

        if not model_values or not any(
            values["scores"] for values in model_values.values()
        ):
            return None
        average_times = {
            model: mean(values["times"])
            for model, values in model_values.items()
            if values["times"]
        }
        fastest_time = min(average_times.values()) if average_times else None
        labels = sorted(model_values, key=str.casefold)
        return {
            "labels": labels,
            "quality": [
                round(mean(model_values[model]["scores"]), 2)
                if model_values[model]["scores"]
                else None
                for model in labels
            ],
            "speed": [
                round(100 * fastest_time / average_times[model], 2)
                if fastest_time and model in average_times
                else None
                for model in labels
            ],
        }


HOME_DASHBOARD = HomeDashboardService()
