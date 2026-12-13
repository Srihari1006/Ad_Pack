"""JSON file storage implementation for campaigns."""

import json
from pathlib import Path
from uuid import uuid4

from app.schemas.campaign import Campaign, CampaignCreate, CampaignUpdate
from app.storage.base import DuplicateCampaignError


class JsonCampaignRepository:
    """JSON-backed campaign repository with atomic file writes."""

    def __init__(self, data_file: Path) -> None:
        self.data_file = data_file
        self.data_file.parent.mkdir(parents=True, exist_ok=True)
        if not self.data_file.exists():
            self._write_raw([])

    def _read_raw(self) -> list[dict[str, object]]:
        if not self.data_file.exists():
            return []
        content = self.data_file.read_text(encoding="utf-8").strip()
        if not content:
            return []
        data = json.loads(content)
        if not isinstance(data, list):
            raise ValueError("Campaign JSON storage is corrupted (expected a list).")
        return data

    def _write_raw(self, records: list[dict[str, object]]) -> None:
        tmp_path = self.data_file.with_suffix(".tmp")
        tmp_path.write_text(json.dumps(records, indent=2), encoding="utf-8")
        tmp_path.replace(self.data_file)

    def list_campaigns(self) -> list[Campaign]:
        return [Campaign.model_validate(item) for item in self._read_raw()]

    def add_campaign(self, payload: CampaignCreate) -> Campaign:
        records = self._read_raw()
        campaign_id = payload.id or f"cmp-{uuid4().hex[:8]}"

        if any(item.get("id") == campaign_id for item in records):
            raise DuplicateCampaignError(f"Campaign with ID '{campaign_id}' already exists.")

        campaign = Campaign(
            id=campaign_id,
            name=payload.name,
            cost=payload.cost,
            expected_revenue=payload.expected_revenue,
            category=payload.category,
        )
        records.append(
            {
                "id": campaign.id,
                "name": campaign.name,
                "cost": campaign.cost,
                "expected_revenue": campaign.expected_revenue,
                "category": campaign.category,
            }
        )
        self._write_raw(records)
        return campaign

    def update_campaign(self, campaign_id: str, payload: CampaignUpdate) -> Campaign | None:
        records = self._read_raw()
        for item in records:
            if item.get("id") == campaign_id:
                item["name"] = payload.name
                item["cost"] = payload.cost
                item["expected_revenue"] = payload.expected_revenue
                item["category"] = payload.category
                self._write_raw(records)
                return Campaign(
                    id=campaign_id,
                    name=payload.name,
                    cost=payload.cost,
                    expected_revenue=payload.expected_revenue,
                    category=payload.category,
                )
        return None

    def delete_campaign(self, campaign_id: str) -> bool:
        records = self._read_raw()
        filtered = [item for item in records if item.get("id") != campaign_id]
        if len(filtered) == len(records):
            return False
        self._write_raw(filtered)
        return True
