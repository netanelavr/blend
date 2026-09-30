from __future__ import annotations

import json
from dataclasses import dataclass, field
from datetime import date, datetime
from pathlib import Path
from typing import Any
from zoneinfo import ZoneInfo

import requests

from israel_music_charts.config import Settings

ISRAEL_TZ = ZoneInfo("Asia/Jerusalem")


@dataclass
class ChartRow:
    rank: int
    artist: str
    title: str
    external_id: str | None = None
    streams: int | None = None
    peak: int | None = None
    days_or_weeks: int | None = None
    extra: dict[str, Any] = field(default_factory=dict)


@dataclass
class FetchResult:
    source: str
    chart_type: str
    chart_date: str
    http_status: int
    raw_bytes: bytes
    raw_content_type: str
    rows: list[ChartRow]
    source_detail: str
    error: str | None = None
    country: str = "IL"

    @property
    def ok(self) -> bool:
        return self.error is None and bool(self.rows)


def israel_today() -> date:
    return datetime.now(ISRAEL_TZ).date()


def resolve_chart_date(settings: Settings) -> str:
    if settings.chart_date:
        return settings.chart_date
    return israel_today().isoformat()


def http_get(url: str, settings: Settings, accept: str = "*/*") -> requests.Response:
    headers = {
        "User-Agent": settings.user_agent,
        "Accept": accept,
        "Accept-Language": "en-US,en;q=0.9,he;q=0.8",
    }
    resp = requests.get(url, headers=headers, timeout=settings.request_timeout)
    return resp


def archive_raw(
    archive_dir: Path,
    *,
    source: str,
    chart_type: str,
    chart_date: str,
    extension: str,
    body: bytes,
    country: str = "IL",
) -> Path:
    dest_dir = archive_dir / country.upper() / source / chart_type / chart_date
    dest_dir.mkdir(parents=True, exist_ok=True)
    stamp = datetime.now(ISRAEL_TZ).strftime("%H%M%S")
    path = dest_dir / f"raw_{stamp}.{extension}"
    path.write_bytes(body)
    # Also keep a stable "latest" copy for the day
    latest = dest_dir / f"latest.{extension}"
    latest.write_bytes(body)
    meta = {
        "country": country.upper(),
        "source": source,
        "chart_type": chart_type,
        "chart_date": chart_date,
        "bytes": len(body),
        "archived_at": datetime.now(ISRAEL_TZ).isoformat(timespec="seconds"),
        "path": str(path.relative_to(archive_dir.parent) if archive_dir.parent.exists() else path),
    }
    (dest_dir / "meta.json").write_text(
        json.dumps(meta, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    return path


def parse_int(value: str | None) -> int | None:
    if value is None:
        return None
    cleaned = value.replace(",", "").replace("+", "").strip()
    if not cleaned or cleaned in {"=", "-", "NEW", "Re"}:
        return None
    try:
        return int(cleaned)
    except ValueError:
        return None
