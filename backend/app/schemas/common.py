"""Common response schemas including health check."""

from typing import Literal

from pydantic import BaseModel, Field


class HealthResponse(BaseModel):
    """Health check payload returned by the backend."""

    status: Literal["ok", "degraded"] = "ok"
    app_name: str
    version: str
    environment: str
    storage_backend: str
    algorithms_ready: bool = Field(
        default=False,
        description="True once full Greedy & DP optimization engines are implemented in Prompt 2.",
    )
