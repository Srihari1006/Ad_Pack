"""Optimization comparison routes (wired to OptimizationService)."""

from fastapi import APIRouter, Depends, HTTPException, status

from app.core.config import Settings, get_settings
from app.schemas.optimization import OptimizationComparisonResponse, OptimizationRequest
from app.services.optimization_service import OptimizationService

router = APIRouter(prefix="/optimize", tags=["Optimization"])


def get_optimization_service(
    settings: Settings = Depends(get_settings),
) -> OptimizationService:
    """Provide an OptimizationService configured with environment bounds."""
    return OptimizationService(max_dp_budget=settings.max_dp_budget)


@router.post("", response_model=OptimizationComparisonResponse)
def run_optimization(
    payload: OptimizationRequest,
    service: OptimizationService = Depends(get_optimization_service),
) -> OptimizationComparisonResponse:
    """Run Greedy baseline and 0/1 Knapsack DP on the supplied campaigns and budget."""
    try:
        return service.compare(payload)
    except ValueError as exc:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            detail=str(exc),
        ) from exc
