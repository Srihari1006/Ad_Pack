"""Schemas for advertising campaign requests and management."""

from pydantic import BaseModel, Field, computed_field, field_validator


class CampaignBase(BaseModel):
    """Shared fields for an advertising campaign request."""

    name: str = Field(..., min_length=1, max_length=120, description="Campaign name")
    cost: int = Field(..., gt=0, description="Positive integer campaign cost")
    expected_revenue: int = Field(..., ge=0, description="Non-negative expected revenue")
    category: str | None = Field(default=None, max_length=64, description="Optional marketplace category")

    @field_validator("name")
    @classmethod
    def validate_non_blank_name(cls, value: str) -> str:
        stripped = value.strip()
        if not stripped:
            raise ValueError("Campaign name must not be blank.")
        return stripped

    @field_validator("category")
    @classmethod
    def normalize_category(cls, value: str | None) -> str | None:
        if value is None:
            return None
        stripped = value.strip()
        return stripped or None


class CampaignCreate(CampaignBase):
    """Payload to create a new campaign."""

    id: str | None = Field(default=None, min_length=1, max_length=64, description="Optional custom ID")

    @field_validator("id")
    @classmethod
    def validate_optional_id(cls, value: str | None) -> str | None:
        if value is None:
            return None
        stripped = value.strip()
        if not stripped:
            raise ValueError("Campaign ID must not be blank.")
        return stripped


class CampaignUpdate(CampaignBase):
    """Payload to update an existing campaign."""


class Campaign(CampaignBase):
    """Stored campaign representation."""

    id: str = Field(..., min_length=1, max_length=64, description="Unique campaign ID")

    @computed_field
    @property
    def revenue_to_cost_ratio(self) -> float:
        """Expected revenue divided by campaign cost."""
        return round(self.expected_revenue / self.cost, 4)


class CampaignListResponse(BaseModel):
    """Response envelope for listing campaigns."""

    items: list[Campaign]
    total: int
