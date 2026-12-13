"""Central API router aggregating all v1 endpoints."""

from fastapi import APIRouter

from app.api.routes import benchmark, campaigns, health, optimize

api_router = APIRouter()
api_router.include_router(health.router)
api_router.include_router(campaigns.router)
api_router.include_router(optimize.router)
api_router.include_router(benchmark.router)
