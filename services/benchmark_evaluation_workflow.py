"""Coordinate deterministic and LLM benchmark evaluation branches."""

from collections import Counter

from services.benchmark_documents import BENCHMARK_ITEMS_KEY
from services.benchmark_evaluation_routing import (
    EMBEDDING_OPEN,
    LLM_EXACT_TEXT,
    LLM_OPEN,
    UNSUPPORTED,
    evaluation_branch,
)
from services.benchmark_llm_evaluation import BenchmarkLlmEvaluationError


class BenchmarkEvaluationWorkflowService:
    """Run each unscored benchmark answer through its assigned scorer."""

    def __init__(
        self,
        deterministic_service,
        llm_service,
        repository,
        embedding_service=None,
    ):
        self.deterministic = deterministic_service
        self.llm = llm_service
        self.repository = repository
        self.embedding = embedding_service

    @staticmethod
    def _automatic_counts(result):
        evaluations = [
            evaluation
            for item in result.get("items", [])
            for evaluation in item.get("evaluations", [])
        ]
        return (
            sum(row.get("status") == "scored" for row in evaluations),
            sum(row.get("status") == "needs_review" for row in evaluations),
            sum(row.get("status") == "error" for row in evaluations),
        )

    @staticmethod
    def _evaluations(result):
        if not result:
            return []
        items = result.get("items")
        if items is None:
            items = result.get("run", {}).get("items", [])
        return [
            evaluation for item in items for evaluation in item.get("evaluations", [])
        ]

    @staticmethod
    def _items(result):
        if not result:
            return []
        items = result.get("items")
        return items if items is not None else result.get("run", {}).get(
            "items", []
        )

    @classmethod
    def _all_zero_item_keys(cls, result):
        keys = set()
        for item in cls._items(result):
            evaluations = item.get("evaluations", [])
            if evaluations and all(
                row.get("status") != "error" and row.get("score") == 0
                for row in evaluations
            ):
                keys.add((item.get("topic"), item.get("item_index")))
        return keys

    @classmethod
    def _embedding_adjudication_plan(cls, result, excluded_item_keys=()):
        excluded = set(excluded_item_keys)
        keys = set()
        reasons = {}
        for item in cls._items(result):
            item_key = (item.get("topic"), item.get("item_index"))
            if item_key in excluded:
                continue
            rows = item.get("evaluations", [])
            triggered_rows = [
                row for row in rows if row.get("requires_llm_adjudication")
            ]
            if not triggered_rows:
                continue
            keys.update(
                (*item_key, row.get("answer_index"))
                for row in rows
                if row.get("answer_index") is not None
            )
            reasons[item_key] = sorted(
                {
                    reason
                    for row in triggered_rows
                    for reason in row.get("llm_adjudication_reasons", [])
                }
            )
        return keys, reasons

    @classmethod
    def _embedding_adjudication_keys(cls, result, excluded_item_keys=()):
        """Return every answer in an item requiring LLM adjudication."""
        keys, _reasons = cls._embedding_adjudication_plan(
            result, excluded_item_keys
        )
        return keys

    @classmethod
    def _merge_reassessment(
        cls,
        results,
        fallback_result,
        audit_key,
    ):
        if not fallback_result:
            return
        indexed = {
            (item.get("topic"), item.get("item_index")): item
            for result in results
            for item in cls._items(result)
        }
        for fallback_item in fallback_result.get("run", {}).get("items", []):
            key = (
                fallback_item.get("topic"),
                fallback_item.get("item_index"),
            )
            source_item = indexed.get(key)
            if source_item is None:
                continue
            source_rows = {
                row.get("answer_index"): row
                for row in source_item.get("evaluations", [])
            }
            for fallback_row in fallback_item.get("evaluations", []):
                if not fallback_row.get("replaced"):
                    continue
                source_row = source_rows.get(fallback_row.get("answer_index"))
                if source_row is None:
                    continue
                original = dict(source_row)
                source_row.update(fallback_row)
                source_row[audit_key] = {
                    "original": original,
                    "replaced": True,
                }

    @classmethod
    def _result_summary(cls, *results):
        evaluations = [
            evaluation for result in results for evaluation in cls._evaluations(result)
        ]
        score_counts = Counter(
            str(evaluation.get("score"))
            for evaluation in evaluations
            if evaluation.get("status") == "scored"
            and evaluation.get("score") is not None
        )
        method_counts = Counter(
            evaluation.get("method")
            for evaluation in evaluations
            if evaluation.get("method")
        )
        return {
            "score_counts": dict(score_counts),
            "method_counts": dict(method_counts),
        }

    @staticmethod
    def _score_key_count(content):
        return sum(
            1
            for section in content
            if isinstance(section, dict)
            for node in section.values()
            if isinstance(node, dict)
            for item in node.get(BENCHMARK_ITEMS_KEY, [])
            if isinstance(item, dict)
            for answer in item.get("answers", [])
            if isinstance(answer, dict)
            if "score" in answer
        )

    @staticmethod
    def _effective_counts(content):
        """Return final scored and review counts from persisted answer state."""
        scored = 0
        review = 0
        for section in content if isinstance(content, list) else []:
            if not isinstance(section, dict):
                continue
            for node in section.values():
                if not isinstance(node, dict):
                    continue
                for item in node.get(BENCHMARK_ITEMS_KEY, []):
                    if not isinstance(item, dict):
                        continue
                    for answer in item.get("answers", []):
                        if not isinstance(answer, dict):
                            continue
                        if answer.get("evaluation_status") == "needs_review":
                            review += 1
                        elif isinstance(answer.get("score"), (int, float)):
                            scored += 1
        return scored, review

    @staticmethod
    def _branch_count(content, branch):
        return sum(
            1
            for section in content
            if isinstance(section, dict)
            for node in section.values()
            if isinstance(node, dict)
            for item in node.get(BENCHMARK_ITEMS_KEY, [])
            if isinstance(item, dict) and evaluation_branch(item) == branch
            for answer in item.get("answers", [])
            if isinstance(answer, dict)
            if "score" not in answer
        )

    @staticmethod
    def _saved_non_llm_all_zero_keys(content):
        keys = set()
        for section in content:
            if not isinstance(section, dict):
                continue
            for topic, node in section.items():
                if not isinstance(node, dict):
                    continue
                for item_index, item in enumerate(
                    node.get(BENCHMARK_ITEMS_KEY, [])
                ):
                    if not isinstance(item, dict):
                        continue
                    if evaluation_branch(item) in {
                        LLM_OPEN,
                        LLM_EXACT_TEXT,
                        UNSUPPORTED,
                    }:
                        continue
                    answers = item.get("answers")
                    valid_answers = (
                        [answer for answer in answers if isinstance(answer, dict)]
                        if isinstance(answers, list)
                        else []
                    )
                    if valid_answers and all(
                        answer.get("score") == 0
                        for answer in valid_answers
                    ):
                        keys.add((topic, item_index))
        return keys

    @classmethod
    def _result_for_item_keys(cls, result, item_keys):
        if not result or not item_keys:
            return None
        items = [
            item
            for item in cls._items(result)
            if (item.get("topic"), item.get("item_index")) in item_keys
        ]
        return {"run": {"items": items}} if items else None

    def evaluate(self, filename, progress_callback=None):
        """Evaluate deterministic answers first, then LLM-only answers."""
        original_content = self.repository.load(filename)
        skipped_count = self._score_key_count(original_content)
        saved_all_zero_keys = self._saved_non_llm_all_zero_keys(
            original_content
        )
        embedding_pending = self._branch_count(original_content, EMBEDDING_OPEN)
        deferred_count = embedding_pending if self.embedding is None else 0
        unsupported_count = self._branch_count(original_content, UNSUPPORTED)
        deterministic_result = None
        if self.deterministic.pending_answer_count(filename):
            deterministic_result = self.deterministic.evaluate_supported_items(
                filename,
                progress_callback=progress_callback,
            )

        llm_result = None
        if self.llm.pending_answer_count(filename):
            llm_result = self.llm.evaluate(
                filename,
                progress_callback=progress_callback,
            )

        embedding_result = None
        if self.embedding is not None and self.embedding.pending_answer_count(filename):
            embedding_result = self.embedding.evaluate(
                filename,
                progress_callback=progress_callback,
            )

        new_all_zero_keys = self._all_zero_item_keys(deterministic_result)
        new_all_zero_keys.update(self._all_zero_item_keys(embedding_result))
        all_zero_keys = saved_all_zero_keys | new_all_zero_keys
        fallback_result = None
        if all_zero_keys:
            fallback_result = self.llm.evaluate_all_zero_items(
                filename,
                all_zero_keys,
                progress_callback=progress_callback,
            )
            self._merge_reassessment(
                (deterministic_result, embedding_result),
                fallback_result,
                "all_zero_reassessment",
            )

        adjudication_keys, adjudication_reasons = (
            self._embedding_adjudication_plan(
                embedding_result,
                all_zero_keys,
            )
        )
        adjudication_result = None
        if adjudication_keys:
            adjudication_result = self.llm.evaluate_embedding_adjudications(
                filename,
                adjudication_keys,
                progress_callback=progress_callback,
                item_reasons=adjudication_reasons,
            )
            self._merge_reassessment(
                (embedding_result,),
                adjudication_result,
                "embedding_adjudication",
            )

        if (
            deterministic_result is None
            and llm_result is None
            and embedding_result is None
            and fallback_result is None
            and adjudication_result is None
        ):
            if unsupported_count:
                raise BenchmarkLlmEvaluationError(
                    "The remaining unscored answers require an evaluation method "
                    "that is not available for their benchmark type."
                )
            if not deferred_count:
                raise BenchmarkLlmEvaluationError(
                    "No unscored benchmark answers were found."
                )
            return {
                "filename": filename,
                "scored_count": 0,
                "deterministic_count": 0,
                "llm_count": 0,
                "embedding_count": 0,
                "deferred_count": deferred_count,
                "error_count": 0,
                "skipped_count": skipped_count,
                "log_filename": None,
                "score_counts": {},
                "method_counts": {},
            }

        deterministic_scored = 0
        _deterministic_reviews = 0
        deterministic_errors = 0
        if deterministic_result is not None:
            (
                deterministic_scored,
                _deterministic_reviews,
                deterministic_errors,
            ) = self._automatic_counts(deterministic_result)
        llm_scored = llm_result.get("scored_count", 0) if llm_result else 0
        llm_errors = llm_result.get("error_count", 0) if llm_result else 0
        embedding_scored = (
            embedding_result.get("scored_count", 0) if embedding_result else 0
        )
        embedding_errors = (
            embedding_result.get("error_count", 0) if embedding_result else 0
        )
        fallback_replaced = (
            fallback_result.get("replaced_count", 0)
            if fallback_result
            else 0
        )
        fallback_errors = (
            fallback_result.get("error_count", 0)
            if fallback_result
            else 0
        )
        adjudication_replaced = (
            adjudication_result.get("replaced_count", 0)
            if adjudication_result
            else 0
        )
        adjudication_errors = (
            adjudication_result.get("error_count", 0)
            if adjudication_result
            else 0
        )
        saved_fallback_result = self._result_for_item_keys(
            fallback_result,
            saved_all_zero_keys - new_all_zero_keys,
        )
        summary = self._result_summary(
            deterministic_result,
            llm_result,
            embedding_result,
            saved_fallback_result,
        )
        effective_scored, effective_reviews = self._effective_counts(
            self.repository.load(filename)
        )
        return {
            "filename": filename,
            "scored_count": effective_scored,
            "deterministic_count": deterministic_scored,
            "llm_count": llm_scored,
            "embedding_count": embedding_scored,
            "needs_review_count": effective_reviews,
            "all_zero_reassessment_count": fallback_replaced,
            "llm_adjudication_count": adjudication_replaced,
            "deferred_count": deferred_count,
            "error_count": (
                deterministic_errors
                + llm_errors
                + embedding_errors
                + fallback_errors
                + adjudication_errors
            ),
            "skipped_count": skipped_count,
            "log_filename": (
                adjudication_result.get("log_filename")
                if adjudication_result and adjudication_result.get("log_filename")
                else fallback_result.get("log_filename")
                if fallback_result and fallback_result.get("log_filename")
                else llm_result.get("log_filename")
                if llm_result and llm_result.get("log_filename")
                else embedding_result.get("log_filename")
                if embedding_result
                else None
            ),
            **summary,
        }
