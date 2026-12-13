"""Reproducible benchmark runner measuring Greedy vs 0/1 Knapsack DP."""

from pathlib import Path
from typing import Literal

from app.algorithms.greedy import solve_greedy
from app.algorithms.knapsack_dp import solve_knapsack_dp
from app.benchmarking.datasets import generate_reproducible_campaigns, save_benchmark_artifact
from app.benchmarking.metrics import measure_callable
from app.schemas.benchmark import BenchmarkCaseResult, BenchmarkCaseSpec, BenchmarkSuiteResponse


def run_benchmark_suite(
    cases: list[BenchmarkCaseSpec],
    *,
    max_dp_budget: int = 100_000,
    artifact_dir: Path | None = None,
) -> BenchmarkSuiteResponse:
    """Run Greedy and 0/1 Knapsack DP on identical reproducible datasets."""
    if not cases:
        raise ValueError("At least one benchmark case specification is required.")

    results: list[BenchmarkCaseResult] = []
    saved_payloads: list[dict[str, object]] = []

    for spec in cases:
        if spec.budget > max_dp_budget:
            raise ValueError(
                f"Benchmark case '{spec.dataset_name}' budget {spec.budget} exceeds "
                f"maximum supported DP capacity ({max_dp_budget})."
            )

        # Dataset generation is completed strictly outside algorithm timing.
        campaigns = generate_reproducible_campaigns(
            campaign_count=spec.campaign_count,
            budget=spec.budget,
            seed=spec.seed,
        )

        greedy_res, greedy_metrics = measure_callable(
            lambda items=campaigns, b=spec.budget: solve_greedy(items, b),
            repetitions=spec.repetitions,
        )
        dp_res, dp_metrics = measure_callable(
            lambda items=campaigns, b=spec.budget: solve_knapsack_dp(items, b),
            repetitions=spec.repetitions,
        )

        revenue_gap = dp_res.total_revenue - greedy_res.total_revenue
        improvement_pct = (
            round((revenue_gap / greedy_res.total_revenue) * 100.0, 2)
            if greedy_res.total_revenue > 0
            else 0.0
        )

        winner: Literal["knapsack_dp", "greedy", "tie"] = (
            "knapsack_dp"
            if dp_res.total_revenue > greedy_res.total_revenue
            else "greedy"
            if greedy_res.total_revenue > dp_res.total_revenue
            else "tie"
        )

        case_result = BenchmarkCaseResult(
            dataset_name=spec.dataset_name,
            campaign_count=spec.campaign_count,
            budget=spec.budget,
            seed=spec.seed,
            repetitions=spec.repetitions,
            greedy_selected_campaign_ids=[item.id for item in greedy_res.selected_items],
            greedy_revenue=greedy_res.total_revenue,
            greedy_cost=greedy_res.total_cost,
            greedy_selected_count=len(greedy_res.selected_items),
            greedy_median_time_ms=greedy_metrics.median_time_ms,
            greedy_peak_memory_kb=greedy_metrics.peak_memory_kb,
            dp_selected_campaign_ids=[item.id for item in dp_res.selected_items],
            dp_revenue=dp_res.total_revenue,
            dp_cost=dp_res.total_cost,
            dp_selected_count=len(dp_res.selected_items),
            dp_median_time_ms=dp_metrics.median_time_ms,
            dp_peak_memory_kb=dp_metrics.peak_memory_kb,
            revenue_gap=revenue_gap,
            improvement_pct=improvement_pct,
            higher_revenue_algorithm=winner,
        )
        results.append(case_result)

        saved_payloads.append(
            {
                "spec": spec.model_dump(),
                "input_campaigns": [
                    {"id": c.id, "name": c.name, "cost": c.cost, "revenue": c.revenue}
                    for c in campaigns
                ],
                "measured_result": case_result.model_dump(),
            }
        )

    saved_path: str | None = None
    if artifact_dir is not None:
        saved_path = save_benchmark_artifact(artifact_dir, saved_payloads)

    return BenchmarkSuiteResponse(
        results=results,
        total_cases=len(results),
        saved_artifact_path=saved_path,
        methodology_note=(
            "Measured using time.perf_counter() (median across repetitions) and "
            "tracemalloc peak Python allocation estimates; dataset generation is excluded from timing."
        ),
    )
