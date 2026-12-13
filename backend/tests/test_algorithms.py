"""Automated unit tests for Greedy baseline and 0/1 Knapsack DP algorithms."""

import random

import pytest

from app.algorithms.base import CampaignItem
from app.algorithms.greedy import solve_greedy
from app.algorithms.knapsack_dp import solve_knapsack_dp


def _assert_budget_and_uniqueness(
    items: tuple[CampaignItem, ...],
    budget: int,
    expected_cost: int,
    expected_revenue: int,
) -> None:
    ids = [item.id for item in items]
    assert len(ids) == len(set(ids)), "Each campaign may be selected at most once."
    assert sum(item.cost for item in items) == expected_cost
    assert sum(item.revenue for item in items) == expected_revenue
    assert expected_cost <= budget


def test_official_abc_worked_example() -> None:
    campaigns = [
        CampaignItem(id="A", name="Campaign A", cost=6, revenue=10),
        CampaignItem(id="B", name="Campaign B", cost=5, revenue=6),
        CampaignItem(id="C", name="Campaign C", cost=5, revenue=6),
    ]
    greedy = solve_greedy(campaigns, budget=10)
    dp = solve_knapsack_dp(campaigns, budget=10)

    assert [c.id for c in greedy.selected_items] == ["A"]
    assert greedy.total_cost == 6
    assert greedy.total_revenue == 10
    _assert_budget_and_uniqueness(greedy.selected_items, 10, greedy.total_cost, greedy.total_revenue)

    assert [c.id for c in dp.selected_items] == ["B", "C"]
    assert dp.total_cost == 10
    assert dp.total_revenue == 12
    _assert_budget_and_uniqueness(dp.selected_items, 10, dp.total_cost, dp.total_revenue)


def test_empty_campaign_list() -> None:
    greedy = solve_greedy([], budget=50)
    dp = solve_knapsack_dp([], budget=50)

    assert greedy.selected_items == ()
    assert greedy.total_cost == 0
    assert greedy.total_revenue == 0

    assert dp.selected_items == ()
    assert dp.total_cost == 0
    assert dp.total_revenue == 0


def test_budget_equal_to_zero() -> None:
    campaigns = [
        CampaignItem(id="A", name="Campaign A", cost=4, revenue=12),
        CampaignItem(id="B", name="Campaign B", cost=1, revenue=5),
    ]
    greedy = solve_greedy(campaigns, budget=0)
    dp = solve_knapsack_dp(campaigns, budget=0)

    assert greedy.selected_items == ()
    assert greedy.total_cost == 0
    assert greedy.total_revenue == 0

    assert dp.selected_items == ()
    assert dp.total_cost == 0
    assert dp.total_revenue == 0


def test_campaign_cost_exceeding_budget() -> None:
    campaigns = [
        CampaignItem(id="BIG", name="Too Expensive", cost=25, revenue=100),
        CampaignItem(id="FIT", name="Fits Budget", cost=10, revenue=20),
    ]
    greedy = solve_greedy(campaigns, budget=15)
    dp = solve_knapsack_dp(campaigns, budget=15)

    assert [c.id for c in greedy.selected_items] == ["FIT"]
    assert [c.id for c in dp.selected_items] == ["FIT"]
    assert dp.total_cost == 10
    assert dp.total_revenue == 20

    # All campaigns exceed budget
    greedy_none = solve_greedy([CampaignItem(id="BIG", name="Too Expensive", cost=25, revenue=100)], budget=15)
    dp_none = solve_knapsack_dp([CampaignItem(id="BIG", name="Too Expensive", cost=25, revenue=100)], budget=15)
    assert greedy_none.selected_items == ()
    assert dp_none.selected_items == ()


def test_multiple_campaigns_with_equal_ratios_deterministic_tie_break() -> None:
    # All campaigns have ratio 2.0; budget = 7 fits C1 (cost 3) + C2 (cost 4) = 7 in input order
    campaigns = [
        CampaignItem(id="C1", name="First", cost=3, revenue=6),
        CampaignItem(id="C2", name="Second", cost=4, revenue=8),
        CampaignItem(id="C3", name="Third", cost=3, revenue=6),
    ]
    greedy = solve_greedy(campaigns, budget=7)
    dp = solve_knapsack_dp(campaigns, budget=7)

    assert [c.id for c in greedy.selected_items] == ["C1", "C2"]
    assert greedy.total_cost == 7
    assert greedy.total_revenue == 14

    assert dp.total_revenue == 14
    _assert_budget_and_uniqueness(dp.selected_items, 7, dp.total_cost, dp.total_revenue)


def test_zero_cost_campaigns_handled_without_division_by_zero() -> None:
    campaigns = [
        CampaignItem(id="FREE1", name="Free Positive", cost=0, revenue=15),
        CampaignItem(id="PAID", name="Paid", cost=5, revenue=10),
        CampaignItem(id="FREE0", name="Free Zero Rev", cost=0, revenue=0),
    ]
    greedy_zero_b = solve_greedy(campaigns, budget=0)
    dp_zero_b = solve_knapsack_dp(campaigns, budget=0)

    assert "FREE1" in [c.id for c in greedy_zero_b.selected_items]
    assert greedy_zero_b.total_cost == 0
    assert greedy_zero_b.total_revenue == 15

    assert [c.id for c in dp_zero_b.selected_items] == ["FREE1"]
    assert dp_zero_b.total_cost == 0
    assert dp_zero_b.total_revenue == 15

    greedy_5 = solve_greedy(campaigns, budget=5)
    dp_5 = solve_knapsack_dp(campaigns, budget=5)
    assert greedy_5.total_revenue == 25
    assert dp_5.total_revenue == 25
    assert [c.id for c in dp_5.selected_items] == ["FREE1", "PAID"]


def test_greedy_vs_dp_divergence_multi_item_case() -> None:
    # Budget = 50:
    # X: cost 30, rev 60 (ratio 2.0)
    # Y: cost 25, rev 45 (ratio 1.8)
    # Z: cost 25, rev 45 (ratio 1.8)
    # Greedy picks X (rev 60, rem 20 -> nothing else fits).
    # DP picks Y + Z (cost 50, rev 90).
    campaigns = [
        CampaignItem(id="X", name="High Ratio", cost=30, revenue=60),
        CampaignItem(id="Y", name="Pair 1", cost=25, revenue=45),
        CampaignItem(id="Z", name="Pair 2", cost=25, revenue=45),
    ]
    greedy = solve_greedy(campaigns, budget=50)
    dp = solve_knapsack_dp(campaigns, budget=50)

    assert greedy.total_revenue == 60
    assert dp.total_revenue == 90
    assert dp.total_revenue > greedy.total_revenue
    assert [c.id for c in dp.selected_items] == ["Y", "Z"]


def test_single_campaign_fits_and_exceeds() -> None:
    single = [CampaignItem(id="SOLO", name="Solo", cost=8, revenue=20)]

    g_fit = solve_greedy(single, budget=8)
    dp_fit = solve_knapsack_dp(single, budget=8)
    assert [c.id for c in g_fit.selected_items] == ["SOLO"]
    assert [c.id for c in dp_fit.selected_items] == ["SOLO"]

    g_miss = solve_greedy(single, budget=7)
    dp_miss = solve_knapsack_dp(single, budget=7)
    assert g_miss.selected_items == ()
    assert dp_miss.selected_items == ()


def test_campaign_selection_reconstruction_and_budget_constraint() -> None:
    campaigns = [
        CampaignItem(id="C1", name="Search Top", cost=4, revenue=9),
        CampaignItem(id="C2", name="Home Banner", cost=7, revenue=14),
        CampaignItem(id="C3", name="Category Boost", cost=3, revenue=6),
        CampaignItem(id="C4", name="Email Promo", cost=5, revenue=11),
        CampaignItem(id="C5", name="Flash Deal", cost=6, revenue=13),
    ]
    budget = 12
    greedy = solve_greedy(campaigns, budget)
    dp = solve_knapsack_dp(campaigns, budget)

    _assert_budget_and_uniqueness(greedy.selected_items, budget, greedy.total_cost, greedy.total_revenue)
    _assert_budget_and_uniqueness(dp.selected_items, budget, dp.total_cost, dp.total_revenue)
    # Optimal for B=12 here: C1 (4,9) + C3 (3,6) + C4 (5,11) = cost 12, rev 26
    assert dp.total_revenue == 26
    assert dp.total_cost == 12
    assert [c.id for c in dp.selected_items] == ["C1", "C3", "C4"]


def test_input_validation_rejects_invalid_values() -> None:
    with pytest.raises(ValueError):
        solve_greedy([], budget=-1)
    with pytest.raises(ValueError):
        solve_knapsack_dp([], budget=-5)
    with pytest.raises(ValueError):
        solve_greedy([CampaignItem(id="A", name="A", cost=-1, revenue=5)], budget=10)
    with pytest.raises(ValueError):
        solve_knapsack_dp([CampaignItem(id="A", name="A", cost=2, revenue=-3)], budget=10)
    with pytest.raises(ValueError):
        solve_greedy(
            [
                CampaignItem(id="DUP", name="One", cost=2, revenue=3),
                CampaignItem(id="DUP", name="Two", cost=3, revenue=4),
            ],
            budget=10,
        )
    with pytest.raises(ValueError):
        solve_knapsack_dp([CampaignItem(id="B", name="Bool", cost=True, revenue=5)], budget=10)


def test_randomized_invariants_dp_never_worse_than_greedy() -> None:
    for seed in range(50):
        rng = random.Random(seed)
        n = rng.randint(1, 25)
        budget = rng.randint(0, 120)
        campaigns = [
            CampaignItem(
                id=f"R{i}",
                name=f"Random {i}",
                cost=0 if (seed % 7 == 0 and i == 0) else rng.randint(1, 45),
                revenue=rng.randint(0, 90),
            )
            for i in range(n)
        ]

        greedy = solve_greedy(campaigns, budget)
        dp = solve_knapsack_dp(campaigns, budget)

        _assert_budget_and_uniqueness(greedy.selected_items, budget, greedy.total_cost, greedy.total_revenue)
        _assert_budget_and_uniqueness(dp.selected_items, budget, dp.total_cost, dp.total_revenue)
        assert dp.total_revenue >= greedy.total_revenue

