"""SQLite storage implementation for persisted campaigns."""

import sqlite3
from pathlib import Path
from uuid import uuid4

from app.schemas.campaign import Campaign, CampaignCreate, CampaignUpdate
from app.storage.base import DuplicateCampaignError


class SqliteCampaignRepository:
    """SQLite-backed campaign repository preserving insertion order."""

    def __init__(self, db_path: Path) -> None:
        self.db_path = db_path
        self.db_path.parent.mkdir(parents=True, exist_ok=True)
        self._initialize_schema()

    def _connect(self) -> sqlite3.Connection:
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        return conn

    def _initialize_schema(self) -> None:
        with self._connect() as conn:
            conn.execute(
                """
                CREATE TABLE IF NOT EXISTS campaigns (
                    seq INTEGER PRIMARY KEY AUTOINCREMENT,
                    id TEXT NOT NULL UNIQUE,
                    name TEXT NOT NULL,
                    cost INTEGER NOT NULL CHECK (cost > 0),
                    expected_revenue INTEGER NOT NULL CHECK (expected_revenue >= 0),
                    category TEXT
                )
                """
            )
            conn.commit()

    def list_campaigns(self) -> list[Campaign]:
        with self._connect() as conn:
            rows = conn.execute(
                "SELECT id, name, cost, expected_revenue, category FROM campaigns ORDER BY seq ASC"
            ).fetchall()
        return [
            Campaign(
                id=row["id"],
                name=row["name"],
                cost=row["cost"],
                expected_revenue=row["expected_revenue"],
                category=row["category"],
            )
            for row in rows
        ]

    def add_campaign(self, payload: CampaignCreate) -> Campaign:
        campaign_id = payload.id or f"cmp-{uuid4().hex[:8]}"
        campaign = Campaign(
            id=campaign_id,
            name=payload.name,
            cost=payload.cost,
            expected_revenue=payload.expected_revenue,
            category=payload.category,
        )
        try:
            with self._connect() as conn:
                conn.execute(
                    """
                    INSERT INTO campaigns (id, name, cost, expected_revenue, category)
                    VALUES (?, ?, ?, ?, ?)
                    """,
                    (
                        campaign.id,
                        campaign.name,
                        campaign.cost,
                        campaign.expected_revenue,
                        campaign.category,
                    ),
                )
                conn.commit()
        except sqlite3.IntegrityError as exc:
            raise DuplicateCampaignError(
                f"Campaign with ID '{campaign_id}' already exists."
            ) from exc
        return campaign

    def update_campaign(self, campaign_id: str, payload: CampaignUpdate) -> Campaign | None:
        with self._connect() as conn:
            cursor = conn.execute(
                """
                UPDATE campaigns
                SET name = ?, cost = ?, expected_revenue = ?, category = ?
                WHERE id = ?
                """,
                (
                    payload.name,
                    payload.cost,
                    payload.expected_revenue,
                    payload.category,
                    campaign_id,
                ),
            )
            conn.commit()
            if cursor.rowcount == 0:
                return None
        return Campaign(
            id=campaign_id,
            name=payload.name,
            cost=payload.cost,
            expected_revenue=payload.expected_revenue,
            category=payload.category,
        )

    def delete_campaign(self, campaign_id: str) -> bool:
        with self._connect() as conn:
            cursor = conn.execute("DELETE FROM campaigns WHERE id = ?", (campaign_id,))
            conn.commit()
            return cursor.rowcount > 0
