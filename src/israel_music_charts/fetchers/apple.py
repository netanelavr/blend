from __future__ import annotations

import json
import time

from israel_music_charts.config import (
    apple_itunes_topsongs_url,
    apple_marketingtools_urls,
    Settings,
)
from israel_music_charts.fetchers.base import (
    ChartRow,
    FetchResult,
    archive_raw,
    http_get,
    resolve_chart_date,
)


def _rows_from_marketingtools(data: dict) -> list[ChartRow]:
    results = data.get("feed", {}).get("results", [])
    rows: list[ChartRow] = []
    for i, item in enumerate(results, start=1):
        rows.append(
            ChartRow(
                rank=i,
                artist=(item.get("artistName") or "").strip(),
                title=(item.get("name") or "").strip(),
                external_id=str(item.get("id") or "") or None,
                extra={
                    "url": item.get("url"),
                    "genres": [g.get("name") for g in item.get("genres", []) if g.get("name")],
                    "releaseDate": item.get("releaseDate"),
                    "via": "apple_marketingtools_rss",
                },
            )
        )
    return rows


def _rows_from_itunes(data: dict) -> list[ChartRow]:
    entries = data.get("feed", {}).get("entry", [])
    if isinstance(entries, dict):
        entries = [entries]
    rows: list[ChartRow] = []
    for i, item in enumerate(entries, start=1):
        title = (item.get("im:name", {}) or {}).get("label", "").strip()
        artist = (item.get("im:artist", {}) or {}).get("label", "").strip()
        ext = None
        id_block = item.get("id", {})
        if isinstance(id_block, dict):
            ext = (id_block.get("attributes") or {}).get("im:id")
        rows.append(
            ChartRow(
                rank=i,
                artist=artist,
                title=title,
                external_id=str(ext) if ext else None,
                extra={"via": "itunes_topsongs_rss"},
            )
        )
    return rows


def fetch_apple_daily(settings: Settings) -> FetchResult:
    chart_date = resolve_chart_date(settings)
    country = settings.country.upper()
    errors: list[str] = []
    apple_urls = apple_marketingtools_urls(country)
    itunes_url = apple_itunes_topsongs_url(country)

    # Try Marketing Tools JSON (with light retries)
    for url in apple_urls:
        for attempt in range(1, 3):
            try:
                resp = http_get(url, settings, accept="application/json")
                raw = resp.content
                if resp.status_code == 200 and raw and raw[:1] == b"{":
                    data = json.loads(raw.decode("utf-8"))
                    rows = _rows_from_marketingtools(data)
                    if rows:
                        archive_raw(
                            settings.archive_dir,
                            source="apple",
                            chart_type="daily",
                            chart_date=chart_date,
                            extension="json",
                            body=raw,
                            country=country,
                        )
                        return FetchResult(
                            source="apple",
                            chart_type="daily",
                            chart_date=chart_date,
                            http_status=resp.status_code,
                            raw_bytes=raw,
                            raw_content_type=resp.headers.get("Content-Type", ""),
                            rows=rows,
                            source_detail="apple_marketingtools_rss",
                            country=country,
                        )
                errors.append(f"{url} attempt {attempt}: HTTP {resp.status_code}")
            except Exception as exc:  # noqa: BLE001
                errors.append(f"{url} attempt {attempt}: {exc}")
            time.sleep(1.5 * attempt)

    # Fallback: iTunes Store topsongs RSS
    try:
        resp = http_get(itunes_url, settings, accept="application/json")
        raw = resp.content
        archive_raw(
            settings.archive_dir,
            source="apple",
            chart_type="daily",
            chart_date=chart_date,
            extension="json",
            body=raw,
            country=country,
        )
        if resp.status_code != 200:
            return FetchResult(
                source="apple",
                chart_type="daily",
                chart_date=chart_date,
                http_status=resp.status_code,
                raw_bytes=raw,
                raw_content_type=resp.headers.get("Content-Type", ""),
                rows=[],
                source_detail="itunes_topsongs_rss",
                error="; ".join(errors + [f"itunes HTTP {resp.status_code}"]),
                country=country,
            )
        data = json.loads(raw.decode("utf-8"))
        rows = _rows_from_itunes(data)
        return FetchResult(
            source="apple",
            chart_type="daily",
            chart_date=chart_date,
            http_status=resp.status_code,
            raw_bytes=raw,
            raw_content_type=resp.headers.get("Content-Type", ""),
            rows=rows,
            source_detail="itunes_topsongs_rss",
            error=None if rows else "; ".join(errors + ["itunes empty"]),
            country=country,
        )
    except Exception as exc:  # noqa: BLE001
        return FetchResult(
            source="apple",
            chart_type="daily",
            chart_date=chart_date,
            http_status=0,
            raw_bytes=b"",
            raw_content_type="",
            rows=[],
            source_detail="apple_failed",
            error="; ".join(errors + [str(exc)]),
            country=country,
        )
