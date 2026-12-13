"""Benchmarking routes (wired to BenchmarkService)."""

from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException, status

from app.core.config import Settings, get_settings
from app.schemas.benchmark import BenchmarkRequest, BenchmarkSuiteResponse
from app.services.benchmark_service import BenchmarkService

router = APIRouter(prefix="/benchmark", tags=["Benchmark"])


def get_benchmark_service(
    settings: Settings = Depends(get_settings),
) -> BenchmarkService:
    """Provide a BenchmarkService configured with environment bounds and artifact dir."""
    return BenchmarkService(
        max_dp_budget=settings.max_dp_budget,
        artifact_dir=Path(settings.data_dir) / "benchmarks",
    )


@router.post("", response_model=BenchmarkSuiteResponse)
def run_benchmark(
    payload: BenchmarkRequest,
    service: BenchmarkService = Depends(get_benchmark_service),
) -> BenchmarkSuiteResponse:
    """Execute reproducible benchmark datasets comparing Greedy and 0/1 Knapsack DP."""
    try:
        return service.run(payload)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            detail=str(exc),
        ) from exc
