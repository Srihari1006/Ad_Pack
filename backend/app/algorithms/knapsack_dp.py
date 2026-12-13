"""0/1 Knapsack Dynamic Programming solver with 2D table reconstruction."""

from app.algorithms.base import (
    CampaignItem,
    SelectionResult,
    validate_optimization_inputs,
)


def solve_knapsack_dp(campaigns: list[CampaignItem], budget: int) -> SelectionResult:
    """Find the optimal subset of campaigns for an integer budget using 0/1 Knapsack DP.

    Recurrence:
        dp[i][w] = dp[i - 1][w]                                       if cost[i] > w
        dp[i][w] = max(dp[i - 1][w], revenue[i] + dp[i - 1][w - c])   otherwise

    Complexity:
        Time: O(n * B) where n is campaign count and B is integer budget.
        Space: O(n * B) for the 2D DP table supporting deterministic reconstruction.
    """
    validate_optimization_inputs(campaigns, budget)

    n = len(campaigns)
    if n == 0:
        return SelectionResult(
            algorithm_name="knapsack_dp",
            selected_items=(),
            total_cost=0,
            total_revenue=0,
        )

    dp: list[list[int]] = [[0] * (budget + 1) for _ in range(n + 1)]

    for i in range(1, n + 1):
        item = campaigns[i - 1]
        cost = item.cost
        revenue = item.revenue
        prev_row = dp[i - 1]
        curr_row = dp[i]

        if cost > budget:
            curr_row[:] = prev_row
            continue

        for w in range(cost):
            curr_row[w] = prev_row[w]

        for w in range(cost, budget + 1):
            skip_val = prev_row[w]
            take_val = revenue + prev_row[w - cost]
            curr_row[w] = take_val if take_val > skip_val else skip_val

    selected: list[CampaignItem] = []
    remaining_w = budget
    for i in range(n, 0, -1):
        if dp[i][remaining_w] != dp[i - 1][remaining_w]:
            item = campaigns[i - 1]
            selected.append(item)
            remaining_w -= item.cost

    selected.reverse()
    total_cost = sum(item.cost for item in selected)
    total_revenue = sum(item.revenue for item in selected)

    return SelectionResult(
        algorithm_name="knapsack_dp",
        selected_items=tuple(selected),
        total_cost=total_cost,
        total_revenue=total_revenue,
    )
