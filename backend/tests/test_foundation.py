"""Foundation tests verifying FastAPI startup, health endpoints, and Swagger docs."""

from fastapi.testclient import TestClient

from app.core.config import Settings
from app.main import create_app


def _client() -> TestClient:
    settings = Settings(environment="test", debug=True)
    return TestClient(create_app(settings))


def test_root_health_returns_ok() -> None:
    client = _client()
    response = client.get("/")
    assert response.status_code == 200
    payload = response.json()
    assert payload["status"] == "ok"
    assert payload["app_name"] == "AdPack API"
    assert payload["algorithms_ready"] is True


def test_v1_health_returns_ok() -> None:
    client = _client()
    response = client.get("/api/v1/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"
    assert response.json()["algorithms_ready"] is True


def test_swagger_docs_and_openapi_available() -> None:
    client = _client()
    assert client.get("/docs").status_code == 200
    openapi = client.get("/openapi.json")
    assert openapi.status_code == 200
    paths = openapi.json()["paths"]
    assert "/api/v1/campaigns" in paths
    assert "/api/v1/optimize" in paths
    assert "/api/v1/benchmark" in paths


def test_cors_origins_parses_comma_separated_string() -> None:
    settings = Settings(
        environment="production",
        debug=False,
        cors_origins="https://adpack.vercel.app, https://preview.vercel.app",  # type: ignore[arg-type]
    )
    assert settings.cors_origins == ["https://adpack.vercel.app", "https://preview.vercel.app"]
