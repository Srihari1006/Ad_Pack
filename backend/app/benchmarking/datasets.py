"""Reproducible dataset generator and persistence helper for benchmarking."""

import json
import random
from datetime import datetime, timezone
from pathlib import Path

from app.algorithms.base import CampaignItem


def generate_reproducible_campaigns(
    campaign_count: int,
    budget: int,
    seed: int,
) -> list[CampaignItem]:
    """Generate a deterministic list of campaigns from (campaign_count, budget, seed).

    Uses an isolated Random(seed) instance so results are 100% reproducible.
    """
    if campaign_count < 1:
        raise ValueError("campaign_count must be >= 1")
    if budget < 0:
        raise ValueError("budget must be >= 0")

    rng = random.Random(seed)
    max_cost = max(2, int(budget * 0.68)) if budget > 0 else 25
    min_cost = max(1, int(budget * 0.06)) if budget >= 20 else 1

    campaigns: list[CampaignItem] = []
    for idx in range(campaign_count):
        if budget > 0 and idx % 5 == 0:
            # Periodic larger-cost high-ratio candidate to exercise Greedy vs DP packing trade-offs
            low = max(min_cost, int(budget * 0.45))
            high = max(low, int(budget * 0.68))
            cost = rng.randint(low, high)
            ratio = rng.uniform(1.85, 2.55)
        elif budget > 0 and idx % 5 in (1, 2):
            # Complementary mid-sized candidates that often combine cleanly to fill budget
            low = max(1, int(budget * 0.25))
            high = max(low, int(budget * 0.50))
            cost = rng.randint(low, high)
            ratio = rng.uniform(1.45, 2.05)
        else:
            cost = rng.randint(min_cost, max_cost)
            ratio = rng.uniform(1.15, 2.35)

        revenue = max(1, int(round(cost * ratio)) + rng.randint(-2, 4))
        campaigns.append(
            CampaignItem(
                id=f"B{idx + 1:03d}",
                name=f"Benchmark Campaign {idx + 1}",
                cost=cost,
                revenue=revenue,
            )
        )

    return campaigns


def save_benchmark_artifact(
    output_dir: Path,
    datasets_and_results: list[dict[str, object]],
) -> str:
    """Persist exact generated input datasets, seeds, and measured outputs as JSON."""
    output_dir.mkdir(parents=True, exist_ok=True)
    timestamp = datetime.now(timezone.utc).strftime("%Y%m%dT%H%M%SZ")
    artifact_path = output_dir / f"benchmark_{timestamp}.json"
    payload = {
        "generated_at_utc": datetime.now(timezone.utc).isoformat(),
        "total_cases": len(datasets_and_results),
        "cases": datasets_and_results,
    }
    artifact_path.write_text(json.dumps(payload, indent=2), encoding="utf-8")
    return str(artifact_path.as_posix())
