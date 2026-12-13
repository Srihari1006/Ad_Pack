"""Domain types, validation, and contracts shared across AdPack optimization algorithms."""

from dataclasses import dataclass
from typing import Protocol


@dataclass(frozen=True, slots=True)
class CampaignItem:
    """Immutable campaign input unit for optimization algorithms."""

    id: str
    name: str
    cost: int
    revenue: int


@dataclass(frozen=True, slots=True)
class SelectionResult:
    """Algorithm output containing chosen campaigns and aggregate totals."""

    algorithm_name: str
    selected_items: tuple[CampaignItem, ...]
    total_cost: int
    total_revenue: int


class AllocationAlgorithm(Protocol):
    """Protocol implemented by Greedy and 0/1 Knapsack DP solvers."""

    def solve(self, campaigns: list[CampaignItem], budget: int) -> SelectionResult:
        """Select a subset of campaigns maximizing expected revenue within budget."""
        ...


def _is_strict_int(value: object) -> bool:
    return isinstance(value, int) and not isinstance(value, bool)


def validate_optimization_inputs(campaigns: list[CampaignItem], budget: int) -> None:
    """Validate integer budget and campaign invariants shared across solvers."""
    if not _is_strict_int(budget) or budget < 0:
        raise ValueError("Budget must be a non-negative integer.")

    seen_ids: set[str] = set()
    for idx, item in enumerate(campaigns):
        if not isinstance(item.id, str) or not item.id.strip():
            raise ValueError(f"Campaign at index {idx} must have a non-empty string ID.")
        if item.id in seen_ids:
            raise ValueError(f"Duplicate campaign ID '{item.id}' is not allowed.")
        seen_ids.add(item.id)

        if not _is_strict_int(item.cost) or item.cost < 0:
            raise ValueError(f"Campaign '{item.id}' cost must be a non-negative integer.")
        if not _is_strict_int(item.revenue) or item.revenue < 0:
            raise ValueError(f"Campaign '{item.id}' revenue must be a non-negative integer.")
