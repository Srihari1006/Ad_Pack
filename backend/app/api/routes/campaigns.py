"""Campaign CRUD routes (wired to CampaignService)."""

from pathlib import Path

from fastapi import APIRouter, Depends, HTTPException, status

from app.core.config import Settings, get_settings
from app.schemas.campaign import Campaign, CampaignCreate, CampaignListResponse, CampaignUpdate
from app.services.campaign_service import CampaignService
from app.storage.base import CampaignRepository, DuplicateCampaignError
from app.storage.json_store import JsonCampaignRepository
from app.storage.sqlite_store import SqliteCampaignRepository

router = APIRouter(prefix="/campaigns", tags=["Campaigns"])


def get_campaign_service(settings: Settings = Depends(get_settings)) -> CampaignService:
    """Provide a configured CampaignService backed by SQLite or JSON storage."""
    data_dir = Path(settings.data_dir)
    repo: CampaignRepository
    if settings.storage_backend == "sqlite":
        repo = SqliteCampaignRepository(data_dir / "adpack.db")
    else:
        repo = JsonCampaignRepository(data_dir / "campaigns.json")
    return CampaignService(repository=repo)


@router.get("", response_model=CampaignListResponse)
def list_campaigns(
    service: CampaignService = Depends(get_campaign_service),
) -> CampaignListResponse:
    """List persisted advertising campaign requests."""
    return service.list_campaigns()


@router.post("", response_model=Campaign, status_code=status.HTTP_201_CREATED)
def create_campaign(
    payload: CampaignCreate,
    service: CampaignService = Depends(get_campaign_service),
) -> Campaign:
    """Add a new advertising campaign request."""
    try:
        return service.create_campaign(payload)
    except DuplicateCampaignError as exc:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(exc),
        ) from exc


@router.put("/{campaign_id}", response_model=Campaign)
def update_campaign(
    campaign_id: str,
    payload: CampaignUpdate,
    service: CampaignService = Depends(get_campaign_service),
) -> Campaign:
    """Update an existing advertising campaign request."""
    updated = service.update_campaign(campaign_id, payload)
    if updated is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Campaign '{campaign_id}' not found.",
        )
    return updated


@router.delete("/{campaign_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_campaign(
    campaign_id: str,
    service: CampaignService = Depends(get_campaign_service),
) -> None:
    """Remove an advertising campaign request by ID."""
    deleted = service.delete_campaign(campaign_id)
    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Campaign '{campaign_id}' not found.",
        )
