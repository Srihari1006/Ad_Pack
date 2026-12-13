"""Greedy baseline algorithm selecting campaigns by revenue-to-cost ratio."""

from app.algorithms.base import (
    CampaignItem,
    SelectionResult,
    validate_optimization_inputs,
)


def _greedy_sort_key(indexed_item: tuple[int, CampaignItem]) -> tuple[int, float, int]:
    """Sort key ordering positive zero-cost items first, then descending ratio, then input index."""
    idx, item = indexed_item
    if item.cost == 0 and item.revenue > 0:
        return (0, 0.0, idx)
    if item.cost > 0 and item.revenue > 0:
        return (1, -(item.revenue / item.cost), idx)
    return (2, 0.0, idx)


def solve_greedy(campaigns: list[CampaignItem], budget: int) -> SelectionResult:
    """Select campaigns by descending revenue-to-cost ratio within budget.

    Complexity:
        Time: O(n log n) for sorting n campaigns by ratio.
        Space: O(n) for the sorted list and selected items.
    """
    validate_optimization_inputs(campaigns, budget)

    if not campaigns:
        return SelectionResult(
            algorithm_name="greedy",
            selected_items=(),
            total_cost=0,
            total_revenue=0,
        )

    ranked = sorted(enumerate(campaigns), key=_greedy_sort_key)

    remaining_budget = budget
    selected: list[CampaignItem] = []
    total_cost = 0
    total_revenue = 0

    for _, item in ranked:
        if item.cost <= remaining_budget:
            selected.append(item)
            remaining_budget -= item.cost
            total_cost += item.cost
            total_revenue += item.revenue

    return SelectionResult(
        algorithm_name="greedy",
        selected_items=tuple(selected),
        total_cost=total_cost,
        total_revenue=total_revenue,
    )
