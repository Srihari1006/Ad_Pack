"""Integration tests for FastAPI Campaign CRUD and Optimization endpoints."""

from pathlib import Path

from fastapi.testclient import TestClient

from app.core.config import Settings
from app.main import create_app


def _client_with_storage(tmp_path: Path, backend: str = "sqlite") -> TestClient:
    settings = Settings(
        environment="test",
        debug=True,
        storage_backend=backend,  # type: ignore[arg-type]
        data_dir=str(tmp_path),
        max_dp_budget=1000,
    )
    return TestClient(create_app(settings))


def test_campaign_crud_lifecycle_sqlite_and_json(tmp_path: Path) -> None:
    for backend in ("sqlite", "json"):
        sub_dir = tmp_path / backend
        client = _client_with_storage(sub_dir, backend=backend)

        initial = client.get("/api/v1/campaigns")
        assert initial.status_code == 200
        assert initial.json() == {"items": [], "total": 0}

        created = client.post(
            "/api/v1/campaigns",
            json={
                "id": "CAMP-1",
                "name": "Sponsored Search Alpha",
                "cost": 6,
                "expected_revenue": 10,
                "category": "Electronics",
            },
        )
        assert created.status_code == 201
        body = created.json()
        assert body["id"] == "CAMP-1"
        assert body["revenue_to_cost_ratio"] == 1.6667

        # Duplicate ID rejected with 409
        dup = client.post(
            "/api/v1/campaigns",
            json={"id": "CAMP-1", "name": "Duplicate", "cost": 5, "expected_revenue": 6},
        )
        assert dup.status_code == 409

        # Auto-generated ID when omitted
        auto_created = client.post(
            "/api/v1/campaigns",
            json={"name": "Homepage Hero", "cost": 5, "expected_revenue": 6},
        )
        assert auto_created.status_code == 201
        assert auto_created.json()["id"].startswith("cmp-")

        listed = client.get("/api/v1/campaigns")
        assert listed.status_code == 200
        assert listed.json()["total"] == 2

        updated = client.put(
            "/api/v1/campaigns/CAMP-1",
            json={
                "name": "Sponsored Search Alpha v2",
                "cost": 8,
                "expected_revenue": 16,
                "category": "Tech",
            },
        )
        assert updated.status_code == 200
        assert updated.json()["name"] == "Sponsored Search Alpha v2"
        assert updated.json()["revenue_to_cost_ratio"] == 2.0

        assert (
            client.put(
                "/api/v1/campaigns/NOPE",
                json={"name": "Missing", "cost": 1, "expected_revenue": 2},
            ).status_code
            == 404
        )

        deleted = client.delete("/api/v1/campaigns/CAMP-1")
        assert deleted.status_code == 204

        missing = client.delete("/api/v1/campaigns/CAMP-1")
        assert missing.status_code == 404


def test_campaign_validation_rejects_invalid_payload(tmp_path: Path) -> None:
    client = _client_with_storage(tmp_path)
    assert (
        client.post(
            "/api/v1/campaigns",
            json={"name": "Zero Cost Not Allowed Here", "cost": 0, "expected_revenue": 5},
        ).status_code
        == 422
    )
    assert (
        client.post(
            "/api/v1/campaigns",
            json={"name": "   ", "cost": 5, "expected_revenue": 5},
        ).status_code
        == 422
    )


def test_optimize_endpoint_official_abc_example(tmp_path: Path) -> None:
    client = _client_with_storage(tmp_path)
    response = client.post(
        "/api/v1/optimize",
        json={
            "budget": 10,
            "campaigns": [
                {"id": "A", "name": "Campaign A", "cost": 6, "revenue": 10},
                {"id": "B", "name": "Campaign B", "cost": 5, "revenue": 6},
                {"id": "C", "name": "Campaign C", "cost": 5, "revenue": 6},
            ],
        },
    )
    assert response.status_code == 200
    data = response.json()

    assert data["budget"] == 10
    assert data["campaign_count"] == 3

    assert data["greedy"]["selected_campaign_ids"] == ["A"]
    assert data["greedy"]["total_cost"] == 6
    assert data["greedy"]["total_revenue"] == 10
    assert data["greedy"]["budget_utilization_pct"] == 60.0
    assert data["greedy"]["execution_time_ms"] >= 0.0

    assert data["knapsack_dp"]["selected_campaign_ids"] == ["B", "C"]
    assert data["knapsack_dp"]["total_cost"] == 10
    assert data["knapsack_dp"]["total_revenue"] == 12
    assert data["knapsack_dp"]["budget_utilization_pct"] == 100.0
    assert data["knapsack_dp"]["execution_time_ms"] >= 0.0

    assert data["revenue_gap"] == 2
    assert data["improvement_pct"] == 20.0
    assert data["dp_is_strictly_better"] is True


def test_optimize_endpoint_validates_bounds_and_duplicates(tmp_path: Path) -> None:
    client = _client_with_storage(tmp_path)

    over_bound = client.post(
        "/api/v1/optimize",
        json={
            "budget": 5000,
            "campaigns": [{"id": "A", "name": "A", "cost": 6, "revenue": 10}],
        },
    )
    assert over_bound.status_code == 422

    dup_ids = client.post(
        "/api/v1/optimize",
        json={
            "budget": 10,
            "campaigns": [
                {"id": "A", "name": "A1", "cost": 4, "revenue": 5},
                {"id": "A", "name": "A2", "cost": 5, "revenue": 6},
            ],
        },
    )
    assert dup_ids.status_code == 422
