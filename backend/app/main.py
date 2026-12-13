"""FastAPI application entry point for AdPack."""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.api.router import api_router
from app.core.config import Settings, get_settings
from app.schemas.common import HealthResponse


def create_app(settings: Settings | None = None) -> FastAPI:
    """Create and configure the FastAPI application instance."""
    resolved_settings = settings or get_settings()

    application = FastAPI(
        title=resolved_settings.app_name,
        version=resolved_settings.app_version,
        description=(
            "AdPack advertising campaign budget allocation and optimization API "
            "(Greedy baseline vs 0/1 Knapsack Dynamic Programming)."
        ),
        docs_url="/docs",
        redoc_url="/redoc",
    )

    application.add_middleware(
        CORSMiddleware,
        allow_origins=resolved_settings.cors_origins,
        allow_origin_regex=resolved_settings.cors_origin_regex,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )

    @application.get("/", response_model=HealthResponse, tags=["Health"])
    def root_health() -> HealthResponse:
        """Root service status endpoint."""
        return HealthResponse(
            status="ok",
            app_name=resolved_settings.app_name,
            version=resolved_settings.app_version,
            environment=resolved_settings.environment,
            storage_backend=resolved_settings.storage_backend,
            algorithms_ready=True,
        )

    application.include_router(api_router, prefix=resolved_settings.api_v1_prefix)
    if settings is not None:
        application.dependency_overrides[get_settings] = lambda: resolved_settings
    return application


app = create_app()
