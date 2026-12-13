"""Optimization orchestration service comparing Greedy and 0/1 Knapsack DP."""

from typing import Literal

from app.algorithms.base import CampaignItem, SelectionResult
from app.algorithms.greedy import solve_greedy
from app.algorithms.knapsack_dp import solve_knapsack_dp
from app.benchmarking.metrics import MeasuredExecution, measure_callable
from app.schemas.optimization import (
    AlgorithmOutcome,
    OptimizationCampaignInput,
    OptimizationComparisonResponse,
    OptimizationRequest,
)


def _build_outcome(
    algorithm: Literal["greedy", "knapsack_dp"],
    result: SelectionResult,
    measured: MeasuredExecution,
    budget: int,
) -> AlgorithmOutcome:
    utilization_pct = round((result.total_cost / budget) * 100.0, 2) if budget > 0 else 0.0
    selected_campaigns = [
        OptimizationCampaignInput(
            id=item.id,
            name=item.name,
            cost=item.cost,
            revenue=item.revenue,
        )
        for item in result.selected_items
    ]
    return AlgorithmOutcome(
        algorithm=algorithm,
        selected_campaign_ids=[item.id for item in result.selected_items],
        selected_campaigns=selected_campaigns,
        total_cost=result.total_cost,
        total_revenue=result.total_revenue,
        budget_utilization_pct=utilization_pct,
        execution_time_ms=measured.median_time_ms,
        peak_memory_kb=measured.peak_memory_kb,
    )


class OptimizationService:
    """Coordinates Greedy baseline and 0/1 Knapsack DP execution."""

    def __init__(self, max_dp_budget: int = 100_000) -> None:
        self.max_dp_budget = max_dp_budget

    def compare(self, request: OptimizationRequest) -> OptimizationComparisonResponse:
        if request.budget > self.max_dp_budget:
            raise ValueError(
                f"Budget {request.budget} exceeds maximum supported DP capacity ({self.max_dp_budget})."
            )

        items = [
            CampaignItem(id=c.id, name=c.name.strip() or c.id, cost=c.cost, revenue=c.revenue)
            for c in request.campaigns
        ]

        greedy_result, greedy_measured = measure_callable(
            lambda: solve_greedy(items, request.budget),
            repetitions=1,
        )
        dp_result, dp_measured = measure_callable(
            lambda: solve_knapsack_dp(items, request.budget),
            repetitions=1,
        )

        revenue_gap = dp_result.total_revenue - greedy_result.total_revenue
        improvement_pct = (
            round((revenue_gap / greedy_result.total_revenue) * 100.0, 2)
            if greedy_result.total_revenue > 0
            else 0.0
        )

        return OptimizationComparisonResponse(
            budget=request.budget,
            campaign_count=len(items),
            greedy=_build_outcome("greedy", greedy_result, greedy_measured, request.budget),
            knapsack_dp=_build_outcome("knapsack_dp", dp_result, dp_measured, request.budget),
            revenue_gap=revenue_gap,
            improvement_pct=improvement_pct,
            dp_is_strictly_better=dp_result.total_revenue > greedy_result.total_revenue,
        )
