from __future__ import annotations

import json
import logging
from typing import Callable

from israel_music_charts.config import Settings
from israel_music_charts.db import (
    db_session,
    get_existing_run,
    insert_entries,
    insert_run,
)
from israel_music_charts.fetchers import (
    fetch_apple_daily,
    fetch_shazam_daily,
    fetch_spotify_daily,
    fetch_spotify_weekly,
)
from israel_music_charts.fetchers.base import FetchResult, archive_raw, resolve_chart_date
from israel_music_charts.matching import match_key

log = logging.getLogger("israel_music_charts")


def _rows_to_entry_dicts(result: FetchResult) -> list[dict]:
    out = []
    for row in result.rows:
        out.append(
            {
                "rank": row.rank,
                "artist": row.artist,
                "title": row.title,
                "match_key": match_key(row.artist, row.title),
                "external_id": row.external_id,
                "streams": row.streams,
                "peak": row.peak,
                "days_or_weeks": row.days_or_weeks,
                "extra_json": json.dumps(row.extra, ensure_ascii=False) if row.extra else None,
            }
        )
    return out


def persist_result(settings: Settings, result: FetchResult, *, force: bool) -> dict:
    chart_date = result.chart_date
    country = (result.country or settings.country or "IL").upper()
    with db_session(settings.db_path) as conn:
        existing = get_existing_run(
            conn, result.source, result.chart_type, chart_date, country=country
        )
        if existing and existing["status"] == "success" and not force:
            return {
                "country": country,
                "source": result.source,
                "chart_type": result.chart_type,
                "chart_date": chart_date,
                "status": "skipped",
                "reason": "already synced for this date (idempotent)",
                "existing_run_id": existing["id"],
                "row_count": existing["row_count"],
                "source_detail": existing["source_detail"],
            }

        if not result.ok:
            run_id = insert_run(
                conn,
                country=country,
                source=result.source,
                chart_type=result.chart_type,
                chart_date=chart_date,
                status="error",
                http_status=result.http_status,
                raw_path=None,
                row_count=0,
                error=result.error,
                source_detail=result.source_detail,
            )
            return {
                "country": country,
                "source": result.source,
                "chart_type": result.chart_type,
                "chart_date": chart_date,
                "status": "error",
                "run_id": run_id,
                "error": result.error,
                "http_status": result.http_status,
                "source_detail": result.source_detail,
            }

        ext = {
            "apple_marketingtools_rss": "json",
            "itunes_topsongs_rss": "json",
            "shazam_official_csv": "csv",
            "shazam_kworb_fallback": "html",
            "kworb": "html",
        }.get(result.source_detail, "bin")
        raw_path = (
            settings.archive_dir
            / country
            / result.source
            / result.chart_type
            / chart_date
            / f"latest.{ext}"
        )
        if not raw_path.exists() and result.raw_bytes:
            raw_path = archive_raw(
                settings.archive_dir,
                source=result.source,
                chart_type=result.chart_type,
                chart_date=chart_date,
                extension=ext,
                body=result.raw_bytes,
                country=country,
            )

        run_id = insert_run(
            conn,
            country=country,
            source=result.source,
            chart_type=result.chart_type,
            chart_date=chart_date,
            status="success",
            http_status=result.http_status,
            raw_path=str(raw_path),
            row_count=len(result.rows),
            error=None,
            source_detail=result.source_detail,
        )
        insert_entries(conn, run_id, _rows_to_entry_dicts(result))
        return {
            "country": country,
            "source": result.source,
            "chart_type": result.chart_type,
            "chart_date": chart_date,
            "status": "success",
            "run_id": run_id,
            "row_count": len(result.rows),
            "http_status": result.http_status,
            "source_detail": result.source_detail,
            "raw_path": str(raw_path),
            "top3": [
                {"rank": r.rank, "artist": r.artist, "title": r.title}
                for r in result.rows[:3]
            ],
        }



def day_fully_synced(settings: Settings) -> bool:
    """True if every planned job for settings.country already has a success run today.

    Used by dual-cron catch-up so a second schedule is a no-op when the primary
    already completed (IMC_FORCE / --force bypasses this).
    """
    if settings.force:
        return False
    chart_date = resolve_chart_date(settings)
    country = settings.country.upper()
    with db_session(settings.db_path) as conn:
        for source, chart_type, _fetcher in planned_jobs(settings):
            existing = get_existing_run(
                conn, source, chart_type, chart_date, country=country
            )
            if not existing or existing["status"] != "success":
                return False
    return True


def all_countries_synced(settings: Settings, countries: tuple[str, ...]) -> bool:
    """True when every country in *countries* is fully synced for today's date."""
    from dataclasses import replace

    if settings.force:
        return False
    for cc in countries:
        if not day_fully_synced(replace(settings, country=cc.upper())):
            return False
    return True


Fetcher = Callable[[Settings], FetchResult]


def planned_jobs(settings: Settings) -> list[tuple[str, str, Fetcher]]:
    jobs: list[tuple[str, str, Fetcher]] = []
    if "apple" in settings.sources:
        jobs.append(("apple", "daily", fetch_apple_daily))
    if "shazam" in settings.sources:
        jobs.append(("shazam", "daily", fetch_shazam_daily))
    if "spotify" in settings.sources:
        jobs.append(("spotify", "daily", fetch_spotify_daily))
        if settings.include_weekly:
            jobs.append(("spotify", "weekly", fetch_spotify_weekly))
    return jobs


def run_sync(settings: Settings) -> list[dict]:
    settings.db_path.parent.mkdir(parents=True, exist_ok=True)
    settings.archive_dir.mkdir(parents=True, exist_ok=True)
    chart_date = resolve_chart_date(settings)
    country = settings.country.upper()
    log.info(
        "Starting sync country=%s chart_date=%s sources=%s force=%s db=%s",
        country,
        chart_date,
        ",".join(settings.sources),
        settings.force,
        settings.db_path,
    )
    summaries: list[dict] = []
    for source, chart_type, fetcher in planned_jobs(settings):
        if not settings.force:
            with db_session(settings.db_path) as conn:
                existing = get_existing_run(
                    conn, source, chart_type, chart_date, country=country
                )
            if existing and existing["status"] == "success":
                summary = {
                    "country": country,
                    "source": source,
                    "chart_type": chart_type,
                    "chart_date": chart_date,
                    "status": "skipped",
                    "reason": "already synced for this date (idempotent)",
                    "existing_run_id": existing["id"],
                    "row_count": existing["row_count"],
                    "source_detail": existing["source_detail"],
                }
                log.info("%s %s/%s → skipped (existing success)", country, source, chart_type)
                summaries.append(summary)
                continue

        log.info("Fetching %s %s/%s …", country, source, chart_type)
        try:
            result = fetcher(settings)
        except Exception as exc:  # noqa: BLE001
            log.exception("Fetcher crashed: %s %s/%s", country, source, chart_type)
            summaries.append(
                {
                    "country": country,
                    "source": source,
                    "chart_type": chart_type,
                    "chart_date": chart_date,
                    "status": "error",
                    "error": str(exc),
                }
            )
            continue
        summary = persist_result(settings, result, force=True)
        log.info(
            "%s %s/%s → %s rows=%s detail=%s",
            country,
            source,
            chart_type,
            summary.get("status"),
            summary.get("row_count"),
            summary.get("source_detail"),
        )
        summaries.append(summary)
    return summaries
