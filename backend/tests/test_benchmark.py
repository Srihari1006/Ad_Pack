"""Tests for reproducible benchmarking, dataset persistence, and POST /api/v1/benchmark."""

import json
from pathlib import Path

from fastapi.testclient import TestClient

from app.benchmarking.datasets import generate_reproducible_campaigns
from app.benchmarking.runner import run_benchmark_suite
from app.core.config import Settings
from app.main import create_app
from app.schemas.benchmark import BenchmarkCaseSpec


def test_reproducible_dataset_generation_is_deterministic() -> None:
    ds_one = generate_reproducible_campaigns(campaign_count=20, budget=250, seed=202)
    ds_two = generate_reproducible_campaigns(campaign_count=20, budget=250, seed=202)
    assert ds_one == ds_two
    assert len(ds_one) == 20
    assert all(item.cost > 0 and item.revenue >= 1 for item in ds_one)


def test_benchmark_suite_measures_and_saves_datasets(tmp_path: Path) -> None:
    cases = [
        BenchmarkCaseSpec(dataset_name="Small-50", campaign_count=10, budget=50, seed=101, repetitions=3),
        BenchmarkCaseSpec(dataset_name="Small-100", campaign_count=10, budget=100, seed=102, repetitions=3),
        BenchmarkCaseSpec(dataset_name="Medium-250", campaign_count=20, budget=250, seed=202, repetitions=3),
        BenchmarkCaseSpec(dataset_name="Large-500", campaign_count=30, budget=500, seed=303, repetitions=3),
    ]
    suite = run_benchmark_suite(cases, max_dp_budget=100_000, artifact_dir=tmp_path)

    assert suite.total_cases == 4
    assert suite.saved_artifact_path is not None
    artifact_file = Path(suite.saved_artifact_path)
    assert artifact_file.exists()

    saved_json = json.loads(artifact_file.read_text(encoding="utf-8"))
    assert saved_json["total_cases"] == 4
    assert len(saved_json["cases"][0]["input_campaigns"]) == 10

    divergent_cases = 0
    for r in suite.results:
        assert r.greedy_cost <= r.budget
        assert r.dp_cost <= r.budget
        assert r.dp_revenue >= r.greedy_revenue
        assert r.revenue_gap == r.dp_revenue - r.greedy_revenue
        assert r.greedy_median_time_ms >= 0.0
        assert r.dp_median_time_ms >= 0.0
        assert r.greedy_peak_memory_kb is not None and r.greedy_peak_memory_kb >= 0.0
        assert r.dp_peak_memory_kb is not None and r.dp_peak_memory_kb >= 0.0
        if r.revenue_gap > 0:
            divergent_cases += 1

    assert divergent_cases >= 1, "At least one benchmark dataset must show Greedy vs DP divergence."


def test_benchmark_handles_zero_greedy_revenue_without_division_error() -> None:
    suite = run_benchmark_suite(
        [BenchmarkCaseSpec(dataset_name="ZeroBudget", campaign_count=10, budget=0, seed=7, repetitions=2)]
    )
    res = suite.results[0]
    assert res.greedy_revenue == 0
    assert res.dp_revenue == 0
    assert res.revenue_gap == 0
    assert res.improvement_pct == 0.0
    assert res.higher_revenue_algorithm == "tie"


def test_benchmark_endpoint_execution_and_validation(tmp_path: Path) -> None:
    settings = Settings(
        environment="test",
        debug=True,
        data_dir=str(tmp_path),
        max_dp_budget=1000,
    )
    client = TestClient(create_app(settings))

    ok_resp = client.post(
        "/api/v1/benchmark",
        json={
            "cases": [
                {"dataset_name": "n10", "campaign_count": 10, "budget": 100, "seed": 101, "repetitions": 3},
                {"dataset_name": "n20", "campaign_count": 20, "budget": 250, "seed": 202, "repetitions": 3},
                {"dataset_name": "n30", "campaign_count": 30, "budget": 500, "seed": 303, "repetitions": 3},
            ]
        },
    )
    assert ok_resp.status_code == 200
    body = ok_resp.json()
    assert body["total_cases"] == 3
    assert body["saved_artifact_path"] is not None

    over_bound = client.post(
        "/api/v1/benchmark",
        json={
            "cases": [
                {"dataset_name": "TooBig", "campaign_count": 10, "budget": 5000, "seed": 1, "repetitions": 2}
            ]
        },
    )
    assert over_bound.status_code == 422

    empty_cases = client.post("/api/v1/benchmark", json={"cases": []})
    assert empty_cases.status_code == 422
