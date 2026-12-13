"""Schemas for 0/1 Knapsack optimization requests and algorithm comparisons."""

from typing import Literal

from pydantic import BaseModel, Field


class OptimizationCampaignInput(BaseModel):
    """Campaign item submitted directly to the optimization engine."""

    id: str = Field(..., min_length=1, max_length=64)
    name: str = Field(default="", max_length=120)
    cost: int = Field(..., ge=0, description="Integer campaign cost")
    revenue: int = Field(..., ge=0, description="Expected campaign revenue")


class OptimizationRequest(BaseModel):
    """Request payload for running Greedy vs 0/1 Knapsack DP."""

    budget: int = Field(..., ge=0, description="Total available integer budget")
    campaigns: list[OptimizationCampaignInput] = Field(default_factory=list)


class AlgorithmOutcome(BaseModel):
    """Execution outcome for a single allocation algorithm."""

    algorithm: Literal["greedy", "knapsack_dp"]
    selected_campaign_ids: list[str]
    selected_campaigns: list[OptimizationCampaignInput]
    total_cost: int
    total_revenue: int
    budget_utilization_pct: float
    execution_time_ms: float
    peak_memory_kb: float | None = None


class OptimizationComparisonResponse(BaseModel):
    """Side-by-side comparison of Greedy and 0/1 Knapsack DP results."""

    budget: int
    campaign_count: int
    greedy: AlgorithmOutcome
    knapsack_dp: AlgorithmOutcome
    revenue_gap: int
    improvement_pct: float
    dp_is_strictly_better: bool
