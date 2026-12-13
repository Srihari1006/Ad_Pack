"""Schemas for benchmarking Greedy vs 0/1 Knapsack DP across dataset sizes."""

from typing import Literal

from pydantic import BaseModel, Field


class BenchmarkCaseSpec(BaseModel):
    """Configuration for a single reproducible benchmark run."""

    dataset_name: str = Field(..., min_length=1, max_length=100)
    campaign_count: int = Field(..., gt=0, le=5000)
    budget: int = Field(..., ge=0)
    seed: int = Field(default=42)
    repetitions: int = Field(default=5, ge=1, le=50)


class BenchmarkRequest(BaseModel):
    """Request payload for executing a suite of benchmark cases."""

    cases: list[BenchmarkCaseSpec] = Field(..., min_length=1, max_length=25)


class BenchmarkCaseResult(BaseModel):
    """Measured benchmark output for one dataset and budget."""

    dataset_name: str
    campaign_count: int
    budget: int
    seed: int
    repetitions: int
    greedy_selected_campaign_ids: list[str]
    greedy_revenue: int
    greedy_cost: int
    greedy_selected_count: int
    greedy_median_time_ms: float
    greedy_peak_memory_kb: float | None = None
    dp_selected_campaign_ids: list[str]
    dp_revenue: int
    dp_cost: int
    dp_selected_count: int
    dp_median_time_ms: float
    dp_peak_memory_kb: float | None = None
    revenue_gap: int
    improvement_pct: float
    higher_revenue_algorithm: Literal["knapsack_dp", "greedy", "tie"]


class BenchmarkSuiteResponse(BaseModel):
    """Measured results for all requested benchmark cases."""

    results: list[BenchmarkCaseResult]
    total_cases: int
    saved_artifact_path: str | None = None
    methodology_note: str
