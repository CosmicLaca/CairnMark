"""Coordinate deterministic and LLM benchmark evaluation branches."""

from collections import Counter

from services.benchmark_documents import BENCHMARK_ITEMS_KEY
from services.benchmark_evaluation_routing import (
    EMBEDDING_OPEN,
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
            sum(row.get("status") != "error" for row in evaluations),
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

    @classmethod
    def _result_summary(cls, *results):
        evaluations = [
            evaluation for result in results for evaluation in cls._evaluations(result)
        ]
        score_counts = Counter(
            str(evaluation.get("score"))
            for evaluation in evaluations
            if evaluation.get("status") != "error"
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

    def evaluate(self, filename, progress_callback=None):
        """Evaluate deterministic answers first, then LLM-only answers."""
        original_content = self.repository.load(filename)
        skipped_count = self._score_key_count(original_content)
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

        if (
            deterministic_result is None
            and llm_result is None
            and embedding_result is None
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
        deterministic_errors = 0
        if deterministic_result is not None:
            deterministic_scored, deterministic_errors = self._automatic_counts(
                deterministic_result
            )
        llm_scored = llm_result.get("scored_count", 0) if llm_result else 0
        llm_errors = llm_result.get("error_count", 0) if llm_result else 0
        embedding_scored = (
            embedding_result.get("scored_count", 0) if embedding_result else 0
        )
        embedding_errors = (
            embedding_result.get("error_count", 0) if embedding_result else 0
        )
        summary = self._result_summary(
            deterministic_result,
            llm_result,
            embedding_result,
        )
        return {
            "filename": filename,
            "scored_count": deterministic_scored + llm_scored + embedding_scored,
            "deterministic_count": deterministic_scored,
            "llm_count": llm_scored,
            "embedding_count": embedding_scored,
            "deferred_count": deferred_count,
            "error_count": deterministic_errors + llm_errors + embedding_errors,
            "skipped_count": skipped_count,
            "log_filename": (
                llm_result.get("log_filename")
                if llm_result
                else embedding_result.get("log_filename")
                if embedding_result
                else None
            ),
            **summary,
        }
