"""Seed the `data_sources` table from data/sources.json.

Usage (from the repo root, with .env.local populated):

    python -m scraper.ingest.seed_sources

Idempotent: existing rows are merged on the `id` primary key.
"""

from __future__ import annotations

import json
from pathlib import Path

from .common import now_iso, upsert

REGISTRY_PATH = Path(__file__).resolve().parents[2] / "data" / "sources.json"


def load_registry() -> list[dict]:
    with REGISTRY_PATH.open(encoding="utf-8") as handle:
        registry = json.load(handle)
    return registry["sources"]


def to_row(source: dict) -> dict:
    return {
        "id": source["id"],
        "dataset": source["dataset"],
        "name": source["name"],
        "publisher": source.get("publisher"),
        "url": source["url"],
        "method": source["method"],
        "cadence": source["cadence"],
        "legal_status": source.get("legalStatus", "review"),
        "priority": source.get("priority", 2),
        "enabled": source.get("enabled", True),
        "fields": source.get("fields", []),
        "notes": source.get("notes"),
        "updated_at": now_iso(),
    }


def main() -> None:
    sources = load_registry()
    rows = [to_row(source) for source in sources]
    upsert("data_sources", rows, on_conflict="id")

    by_dataset: dict[str, int] = {}
    for source in sources:
        by_dataset[source["dataset"]] = by_dataset.get(source["dataset"], 0) + 1

    enabled = sum(1 for source in sources if source.get("enabled", True))
    print(f"Seeded {len(rows)} sources ({enabled} enabled).")
    for dataset, count in sorted(by_dataset.items()):
        print(f"  {dataset}: {count}")


if __name__ == "__main__":
    main()
