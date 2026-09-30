from __future__ import annotations

import csv
import io
import re

from bs4 import BeautifulSoup

from israel_music_charts.config import Settings, shazam_csv_url, shazam_kworb_url
from israel_music_charts.fetchers.base import (
    ChartRow,
    FetchResult,
    archive_raw,
    http_get,
    resolve_chart_date,
)
from israel_music_charts.matching import split_artist_title


def _parse_official_csv(text: str) -> list[ChartRow]:
    # Shazam CSV often starts with blank / copyright lines before the header.
    lines = text.splitlines()
    header_idx = None
    for i, line in enumerate(lines):
        lower = line.lower()
        if "rank" in lower and ("title" in lower or "track" in lower):
            header_idx = i
            break
        if "chart position" in lower or "position" in lower:
            header_idx = i
            break
    if header_idx is None:
        sample = "\n".join(lines[:30])
        raise ValueError(f"Could not find CSV header. Head:\n{sample[:400]}")

    reader = csv.DictReader(io.StringIO("\n".join(lines[header_idx:])))
    rows: list[ChartRow] = []
    for rec in reader:
        keyed = {(k or "").strip().lower(): (v or "").strip() for k, v in rec.items()}
        rank_raw = (
            keyed.get("rank")
            or keyed.get("chart position")
            or keyed.get("position")
            or keyed.get("pos")
        )
        title = keyed.get("title") or keyed.get("track name") or keyed.get("song") or ""
        artist = keyed.get("artist") or keyed.get("artist name") or ""
        if not rank_raw or not title:
            continue
        try:
            rank = int(re.sub(r"[^\d]", "", rank_raw))
        except ValueError:
            continue
        shazam_id = keyed.get("song id") or keyed.get("id") or None
        rows.append(
            ChartRow(
                rank=rank,
                artist=artist,
                title=title,
                external_id=shazam_id,
                extra={"via": "shazam_csv"},
            )
        )
    return rows


def _parse_kworb_html(html: str) -> list[ChartRow]:
    soup = BeautifulSoup(html, "lxml")
    table = soup.find("table")
    if table is None:
        raise ValueError("No table found on kworb Shazam page")
    rows: list[ChartRow] = []
    for tr in table.find_all("tr"):
        cells = [c.get_text(" ", strip=True) for c in tr.find_all(["td", "th"])]
        if not cells or not cells[0].isdigit():
            continue
        rank = int(cells[0])
        combined = cells[2] if len(cells) >= 3 else cells[-1]
        artist, title = split_artist_title(combined)
        if not title:
            continue
        rows.append(
            ChartRow(
                rank=rank,
                artist=artist,
                title=title,
                extra={"via": "kworb", "raw": combined},
            )
        )
    return rows


def fetch_shazam_daily(settings: Settings) -> FetchResult:
    """Try official Shazam CSV; fall back to kworb Shazam HTML on failure."""
    chart_date = resolve_chart_date(settings)
    country = settings.country.upper()
    csv_url = shazam_csv_url(country)
    kworb_url = shazam_kworb_url(country)

    # --- official CSV ---
    try:
        resp = http_get(
            csv_url,
            settings,
            accept="text/csv,text/plain,application/octet-stream,*/*",
        )
        raw = resp.content
        text = raw.decode("utf-8", errors="replace")
        is_html_block = resp.status_code != 200 or "405 Not allowed" in text or "<html" in text[:200].lower()
        if not is_html_block:
            rows = _parse_official_csv(text)
            path = archive_raw(
                settings.archive_dir,
                source="shazam",
                chart_type="daily",
                chart_date=chart_date,
                extension="csv",
                body=raw,
                country=country,
            )
            if rows:
                return FetchResult(
                    source="shazam",
                    chart_type="daily",
                    chart_date=chart_date,
                    http_status=resp.status_code,
                    raw_bytes=raw,
                    raw_content_type=resp.headers.get("Content-Type", ""),
                    rows=rows,
                    source_detail="shazam_official_csv",
                    country=country,
                )
            official_error = f"CSV parsed 0 rows (archived {path.name})"
        else:
            official_error = f"official CSV HTTP {resp.status_code} (blocked/html)"
            archive_raw(
                settings.archive_dir,
                source="shazam",
                chart_type="daily",
                chart_date=chart_date,
                extension="csv.blocked.html",
                body=raw,
                country=country,
            )
    except Exception as exc:  # noqa: BLE001 — record and fall back
        official_error = f"official CSV error: {exc}"

    # --- kworb fallback ---
    resp2 = http_get(kworb_url, settings, accept="text/html")
    raw2 = resp2.content
    archive_raw(
        settings.archive_dir,
        source="shazam",
        chart_type="daily",
        chart_date=chart_date,
        extension="html",
        body=raw2,
        country=country,
    )
    if resp2.status_code != 200:
        return FetchResult(
            source="shazam",
            chart_type="daily",
            chart_date=chart_date,
            http_status=resp2.status_code,
            raw_bytes=raw2,
            raw_content_type=resp2.headers.get("Content-Type", ""),
            rows=[],
            source_detail="shazam_kworb_fallback",
            error=f"{official_error}; kworb HTTP {resp2.status_code} url={kworb_url}",
            country=country,
        )

    try:
        rows = _parse_kworb_html(raw2.decode("utf-8", errors="replace"))
    except Exception as exc:  # noqa: BLE001
        return FetchResult(
            source="shazam",
            chart_type="daily",
            chart_date=chart_date,
            http_status=resp2.status_code,
            raw_bytes=raw2,
            raw_content_type=resp2.headers.get("Content-Type", ""),
            rows=[],
            source_detail="shazam_kworb_fallback",
            error=f"{official_error}; kworb parse error: {exc}",
            country=country,
        )

    return FetchResult(
        source="shazam",
        chart_type="daily",
        chart_date=chart_date,
        http_status=resp2.status_code,
        raw_bytes=raw2,
        raw_content_type=resp2.headers.get("Content-Type", ""),
        rows=rows,
        source_detail="shazam_kworb_fallback",
        error=None if rows else f"{official_error}; kworb empty",
        country=country,
    )
