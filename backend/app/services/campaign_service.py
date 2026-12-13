"""Campaign management business logic service."""

from app.schemas.campaign import Campaign, CampaignCreate, CampaignListResponse, CampaignUpdate
from app.storage.base import CampaignRepository


class CampaignService:
    """Handles campaign validation, ID generation, and persistence."""

    def __init__(self, repository: CampaignRepository) -> None:
        self.repository = repository

    def list_campaigns(self) -> CampaignListResponse:
        items = self.repository.list_campaigns()
        return CampaignListResponse(items=items, total=len(items))

    def create_campaign(self, payload: CampaignCreate) -> Campaign:
        return self.repository.add_campaign(payload)

    def update_campaign(self, campaign_id: str, payload: CampaignUpdate) -> Campaign | None:
        return self.repository.update_campaign(campaign_id, payload)

    def delete_campaign(self, campaign_id: str) -> bool:
        return self.repository.delete_campaign(campaign_id)
