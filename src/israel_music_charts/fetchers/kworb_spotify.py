from __future__ import annotations

import re

from bs4 import BeautifulSoup

from israel_music_charts.config import (
    Settings,
    spotify_kworb_daily_url,
    spotify_kworb_weekly_url,
)
from israel_music_charts.fetchers.base import (
    ChartRow,
    FetchResult,
    archive_raw,
    http_get,
    parse_int,
    resolve_chart_date,
)
from israel_music_charts.matching import split_artist_title


def _parse_kworb_spotify(html: str) -> list[ChartRow]:
    soup = BeautifulSoup(html, "lxml")
    table = soup.find("table")
    if table is None:
        raise ValueError("No table on kworb Spotify page")

    header_cells = []
    first_row = table.find("tr")
    if first_row:
        header_cells = [c.get_text(" ", strip=True).lower() for c in first_row.find_all(["th", "td"])]

    def col_idx(*names: str) -> int | None:
        for name in names:
            for i, h in enumerate(header_cells):
                if h == name or h.startswith(name):
                    return i
        return None

    idx_artist = col_idx("artist and title", "artist - title")
    idx_streams = col_idx("streams")
    idx_peak = col_idx("pk")
    idx_days = col_idx("days", "wks")

    rows: list[ChartRow] = []
    for tr in table.find_all("tr"):
        cells = [c.get_text(" ", strip=True) for c in tr.find_all(["td", "th"])]
        if not cells or not cells[0].isdigit():
            continue
        rank = int(cells[0])
        if idx_artist is not None and idx_artist < len(cells):
            combined = cells[idx_artist]
        elif len(cells) >= 3:
            combined = cells[2]
        else:
            combined = cells[-1]
        artist, title = split_artist_title(combined)
        if not title:
            continue

        streams = parse_int(cells[idx_streams]) if idx_streams is not None and idx_streams < len(cells) else None
        peak = parse_int(cells[idx_peak]) if idx_peak is not None and idx_peak < len(cells) else None
        days = parse_int(cells[idx_days]) if idx_days is not None and idx_days < len(cells) else None

        external_id = None
        link = tr.find("a", href=True)
        if link and "spotify.com" in link["href"]:
            m = re.search(r"track/([a-zA-Z0-9]+)", link["href"])
            if m:
                external_id = m.group(1)

        rows.append(
            ChartRow(
                rank=rank,
                artist=artist,
                title=title,
                external_id=external_id,
                streams=streams,
                peak=peak,
                days_or_weeks=days,
                extra={"raw": combined, "via": "kworb"},
            )
        )
    return rows


def _fetch(settings: Settings, *, chart_type: str, url: str) -> FetchResult:
    chart_date = resolve_chart_date(settings)
    country = settings.country.upper()
    resp = http_get(url, settings, accept="text/html")
    raw = resp.content
    archive_raw(
        settings.archive_dir,
        source="spotify",
        chart_type=chart_type,
        chart_date=chart_date,
        extension="html",
        body=raw,
        country=country,
    )
    if resp.status_code != 200:
        return FetchResult(
            source="spotify",
            chart_type=chart_type,
            chart_date=chart_date,
            http_status=resp.status_code,
            raw_bytes=raw,
            raw_content_type=resp.headers.get("Content-Type", ""),
            rows=[],
            source_detail="kworb",
            error=f"HTTP {resp.status_code} url={url}",
            country=country,
        )
    try:
        rows = _parse_kworb_spotify(raw.decode("utf-8", errors="replace"))
    except Exception as exc:  # noqa: BLE001
        return FetchResult(
            source="spotify",
            chart_type=chart_type,
            chart_date=chart_date,
            http_status=resp.status_code,
            raw_bytes=raw,
            raw_content_type=resp.headers.get("Content-Type", ""),
            rows=[],
            source_detail="kworb",
            error=str(exc),
            country=country,
        )
    return FetchResult(
        source="spotify",
        chart_type=chart_type,
        chart_date=chart_date,
        http_status=resp.status_code,
        raw_bytes=raw,
        raw_content_type=resp.headers.get("Content-Type", ""),
        rows=rows,
        source_detail="kworb",
        error=None if rows else "empty chart",
        country=country,
    )


def fetch_spotify_daily(settings: Settings) -> FetchResult:
    return _fetch(
        settings,
        chart_type="daily",
        url=spotify_kworb_daily_url(settings.country),
    )


def fetch_spotify_weekly(settings: Settings) -> FetchResult:
    return _fetch(
        settings,
        chart_type="weekly",
        url=spotify_kworb_weekly_url(settings.country),
    )
