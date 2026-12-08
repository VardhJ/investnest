"""Shared ingestion primitives for the Phase 1 datasets.

Every worker follows the same lifecycle so provenance is consistent:

    run_id = start_run(source_id, dataset)
    try:
        payload = fetch(...)                    # adapter-specific
        raw_id = store_raw(source_id, run_id, url, payload, ...)
        rows   = parse(payload)                 # adapter-specific
        upsert("reit_snapshots", rows, ["instrument_id", "as_of_date", "source_id"])
        finish_run(run_id, status="success", fetched=len(rows), written=len(rows))
    except Exception as exc:
        finish_run(run_id, status="failed", error=str(exc))
        raise

Only `requests` and `python-dotenv` are required, matching scraper/requirements.txt.
"""

from __future__ import annotations

import hashlib
import os
import subprocess
from datetime import datetime, timezone
from typing import Any, Iterable

import requests
from dotenv import load_dotenv

# .env.local lives at the repo root, two levels above this file.
load_dotenv(os.path.join(os.path.dirname(__file__), "..", "..", ".env.local"))

SUPABASE_URL = (os.getenv("SUPABASE_URL") or os.getenv("NEXT_PUBLIC_SUPABASE_URL") or "").rstrip("/")
SUPABASE_KEY = os.getenv("SUPABASE_SERVICE_KEY") or ""

# Bodies above this size go to Storage instead of Postgres.
MAX_INLINE_BODY_BYTES = 900_000


class SupabaseError(RuntimeError):
    """Raised when a Supabase REST call returns a non-2xx response."""


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def sha256_bytes(payload: bytes) -> str:
    return hashlib.sha256(payload).hexdigest()


def _headers(prefer: str | None = None) -> dict[str, str]:
    if not SUPABASE_URL or not SUPABASE_KEY:
        raise SupabaseError(
            "SUPABASE_URL (or NEXT_PUBLIC_SUPABASE_URL) and SUPABASE_SERVICE_KEY must be set"
        )
    headers = {
        "apikey": SUPABASE_KEY,
        "Authorization": f"Bearer {SUPABASE_KEY}",
        "Content-Type": "application/json",
    }
    if prefer:
        headers["Prefer"] = prefer
    return headers


def _request(
    method: str,
    table: str,
    *,
    params: dict[str, str] | None = None,
    payload: Any = None,
    prefer: str | None = None,
    timeout: int = 30,
) -> requests.Response:
    url = f"{SUPABASE_URL}/rest/v1/{table}"
    response = requests.request(
        method,
        url,
        headers=_headers(prefer),
        params=params or {},
        json=payload,
        timeout=timeout,
    )
    if response.status_code >= 300:
        raise SupabaseError(
            f"{method} {table} -> {response.status_code}: {response.text[:400]}"
        )
    return response


def upsert(
    table: str,
    rows: Iterable[dict[str, Any]],
    on_conflict: str | None = None,
    *,
    returning: bool = False,
) -> list[dict[str, Any]]:
    """Insert or merge rows, optionally returning the written records."""
    rows = list(rows)
    if not rows:
        return []

    prefer = "resolution=merge-duplicates"
    if returning:
        prefer += ",return=representation"

    params = {"on_conflict": on_conflict} if on_conflict else None
    response = _request("POST", table, params=params, payload=rows, prefer=prefer)
    return response.json() if returning and response.content else []


def _git_sha() -> str | None:
    try:
        return (
            subprocess.check_output(
                ["git", "rev-parse", "--short", "HEAD"],
                cwd=os.path.dirname(__file__),
                stderr=subprocess.DEVNULL,
                text=True,
            ).strip()
            or None
        )
    except Exception:
        return None


def start_run(source_id: str, dataset: str, metadata: dict[str, Any] | None = None) -> str:
    """Open an ingest run and return its id."""
    rows = upsert(
        "ingest_runs",
        [
            {
                "source_id": source_id,
                "dataset": dataset,
                "started_at": now_iso(),
                "status": "running",
                "git_sha": _git_sha(),
                "metadata": metadata or {},
            }
        ],
        returning=True,
    )
    return rows[0]["id"]


def finish_run(
    run_id: str,
    *,
    status: str,
    fetched: int = 0,
    written: int = 0,
    skipped: int = 0,
    error: str | None = None,
    metadata: dict[str, Any] | None = None,
) -> None:
    body: dict[str, Any] = {
        "finished_at": now_iso(),
        "status": status,
        "records_fetched": fetched,
        "records_written": written,
        "records_skipped": skipped,
        "error": error,
    }
    if metadata is not None:
        body["metadata"] = metadata

    _request("PATCH", "ingest_runs", params={"id": f"eq.{run_id}"}, payload=body)


def store_raw(
    *,
    source_id: str,
    run_id: str,
    url: str,
    body: bytes | str,
    content_type: str | None = None,
    http_status: int | None = None,
    metadata: dict[str, Any] | None = None,
) -> str | None:
    """Persist the fetched document for replay and return its hash.

    Large bodies are truncated from Postgres (metadata + hash still recorded).
    Wire Supabase Storage in a later step if raw PDFs need full retention.
    """
    if isinstance(body, str):
        raw = body.encode("utf-8")
    else:
        raw = body

    digest = sha256_bytes(raw)
    inline = raw[:MAX_INLINE_BODY_BYTES].decode("utf-8", errors="replace")

    upsert(
        "raw_documents",
        [
            {
                "source_id": source_id,
                "run_id": run_id,
                "url": url,
                "content_sha256": digest,
                "content_type": content_type,
                "http_status": http_status,
                "byte_size": len(raw),
                "fetched_at": now_iso(),
                "body": inline,
                "metadata": metadata or {},
            }
        ],
        on_conflict="content_sha256,url",
    )
    return digest


def fetch(
    url: str,
    *,
    headers: dict[str, str] | None = None,
    timeout: int = 30,
) -> requests.Response:
    """Small wrapper so adapters share a consistent User-Agent and timeout."""
    default_headers = {
        "User-Agent": (
            "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) "
            "AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
        ),
        "Accept-Language": "en-US,en;q=0.9",
    }
    if headers:
        default_headers.update(headers)
    return requests.get(url, headers=default_headers, timeout=timeout)
