"""Storage interface and exceptions for campaign persistence."""

from typing import Protocol

from app.schemas.campaign import Campaign, CampaignCreate, CampaignUpdate


class DuplicateCampaignError(Exception):
    """Raised when attempting to insert a campaign with an existing ID."""


class CampaignRepository(Protocol):
    """Repository protocol for reading and writing campaigns."""

    def list_campaigns(self) -> list[Campaign]:
        """Return all persisted campaigns."""
        ...

    def add_campaign(self, payload: CampaignCreate) -> Campaign:
        """Persist a new campaign and return it."""
        ...

    def update_campaign(self, campaign_id: str, payload: CampaignUpdate) -> Campaign | None:
        """Update an existing campaign by ID, returning None if not found."""
        ...

    def delete_campaign(self, campaign_id: str) -> bool:
        """Delete a campaign by ID, returning True if found and deleted."""
        ...
