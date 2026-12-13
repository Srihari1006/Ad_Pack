"""Benchmark orchestration service."""

from pathlib import Path

from app.benchmarking.runner import run_benchmark_suite
from app.schemas.benchmark import BenchmarkRequest, BenchmarkSuiteResponse


class BenchmarkService:
    """Runs reproducible Greedy vs DP benchmark suites."""

    def __init__(self, max_dp_budget: int = 100_000, artifact_dir: Path | None = None) -> None:
        self.max_dp_budget = max_dp_budget
        self.artifact_dir = artifact_dir

    def run(self, request: BenchmarkRequest) -> BenchmarkSuiteResponse:
        return run_benchmark_suite(
            request.cases,
            max_dp_budget=self.max_dp_budget,
            artifact_dir=self.artifact_dir,
        )
