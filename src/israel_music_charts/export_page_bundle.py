"""Export SQLite chart snapshots → static PageBundle JSON for the Vite app.

Supports LIVE_COUNTRIES (see config.LIVE_COUNTRIES). Internal DB source name ``spotify`` is
mapped to frontend schema name ``kworb``. Daily runs drive the blend.
"""
from __future__ import annotations

import json
import sqlite3
from collections import defaultdict
from datetime import date, datetime, timezone
from pathlib import Path
from typing import Any

from israel_music_charts.config import LIVE_COUNTRIES, ROOT
from israel_music_charts.matching import clean_display_text, merge_key

# Frontend SourceName values
UI_SOURCES = ("apple", "shazam", "kworb")
# DB source → UI source
DB_TO_UI = {"apple": "apple", "shazam": "shazam", "spotify": "kworb"}
CHART_SIZE = 100
PENALTY_RANK = 101
TOP_N = 50
VELOCITY_WINDOW = 4
DEFAULT_COUNTRY = "IL"


def _norm(rank: int | None) -> float:
    return (PENALTY_RANK if rank is None else rank) / CHART_SIZE


def blended_score(ranks: dict[str, int | None]) -> float:
    return sum(_norm(ranks.get(s)) for s in UI_SOURCES) / len(UI_SOURCES)


def rise_velocity(hist: list[int | None]) -> float | None:
    window = hist[-VELOCITY_WINDOW:]
    if len(window) < 2:
        return None
    start, end = window[0], window[-1]
    if start is None or end is None:
        return None
    return round((start - end) / max(1, len(window) - 1), 3)



def dedupe_appearances_by_week(apps: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Collapse daily rows into one appearance per ISO week.

    Keep the best (lowest) rank within the week; on a tie prefer the latest
    chart_date so the retained row matches the most recent snapshot.
    """
    best: dict[tuple[int, int], dict[str, Any]] = {}
    for a in apps:
        key = (int(a["year"]), int(a["week"]))
        prev = best.get(key)
        if prev is None:
            best[key] = a
            continue
        if a["rank"] < prev["rank"] or (
            a["rank"] == prev["rank"] and a["chart_date"] > prev["chart_date"]
        ):
            best[key] = a
    return [best[k] for k in sorted(best.keys())]


def song_id_for(db_id: int) -> str:
    return f"s{db_id}"


def _prefer_display(a: str, b: str) -> str:
    """Prefer Latin-script / cleaner labels when merging Hebrew↔Latin variants."""
    a_c = clean_display_text(a or "")
    b_c = clean_display_text(b or "")
    if not a_c:
        return b_c
    if not b_c:
        return a_c
    a_latin = any("a" <= ch.lower() <= "z" for ch in a_c)
    b_latin = any("a" <= ch.lower() <= "z" for ch in b_c)
    if a_latin and not b_latin:
        return a_c
    if b_latin and not a_latin:
        return b_c
    return a_c if len(a_c) <= len(b_c) else b_c


def merge_songs_by_alias(by_song: dict[int, dict[str, Any]]) -> dict[int, dict[str, Any]]:
    """Collapse safe duplicate song rows (e.g. Roei Adam / רואי אדם + same title)."""
    groups: dict[str, list[int]] = {}
    for sid, meta in by_song.items():
        key = merge_key(meta.get("artist") or "", meta.get("title") or "")
        groups.setdefault(key, []).append(sid)

    out: dict[int, dict[str, Any]] = {}
    for sids in groups.values():
        primary = min(sids)  # stable primary id
        base = dict(by_song[primary])
        ranks = {s: base["ranks"].get(s) for s in UI_SOURCES}
        artist = clean_display_text(base.get("artist") or "")
        title = clean_display_text(base.get("title") or "")
        for sid in sids:
            if sid == primary:
                continue
            other = by_song[sid]
            artist = _prefer_display(artist, other.get("artist") or "")
            title = _prefer_display(title, other.get("title") or "")
            for src in UI_SOURCES:
                r = other["ranks"].get(src)
                prev = ranks.get(src)
                if r is not None and (prev is None or r < prev):
                    ranks[src] = r
        base["artist"] = artist
        base["title"] = title
        base["ranks"] = ranks
        base["song_id"] = primary
        out[primary] = base
    return out


def _connect(db_path: Path) -> sqlite3.Connection:
    # Use shared connect so country-column migration runs before queries.
    from israel_music_charts.db import connect

    return connect(db_path)


def list_chart_dates(conn: sqlite3.Connection, *, country: str = DEFAULT_COUNTRY) -> list[str]:
    """Dates that have at least one successful daily run for a blend source."""
    rows = conn.execute(
        """
        SELECT DISTINCT chart_date
        FROM sync_runs
        WHERE status = 'success'
          AND chart_type = 'daily'
          AND source IN ('apple', 'shazam', 'spotify')
          AND country = ?
        ORDER BY chart_date
        """,
        (country.upper(),),
    ).fetchall()
    return [r["chart_date"] for r in rows]


def load_source_ranks_for_date(
    conn: sqlite3.Connection, chart_date: str, *, country: str = DEFAULT_COUNTRY
) -> dict[int, dict[str, Any]]:
    """song_db_id → {ui_source: rank, artist, title, match_key}."""
    rows = conn.execute(
        """
        SELECT s.id AS song_id, s.canonical_artist, s.canonical_title, s.match_key,
               sr.source, ce.rank, ce.artist, ce.title
        FROM chart_entries ce
        JOIN sync_runs sr ON ce.sync_run_id = sr.id
        JOIN songs s ON ce.song_id = s.id
        WHERE sr.status = 'success'
          AND sr.chart_type = 'daily'
          AND sr.chart_date = ?
          AND sr.country = ?
          AND sr.source IN ('apple', 'shazam', 'spotify')
        ORDER BY sr.source, ce.rank
        """,
        (chart_date, country.upper()),
    ).fetchall()

    by_song: dict[int, dict[str, Any]] = {}
    for r in rows:
        sid = int(r["song_id"])
        ui = DB_TO_UI[r["source"]]
        entry = by_song.setdefault(
            sid,
            {
                "song_id": sid,
                "artist": clean_display_text(r["canonical_artist"] or r["artist"] or ""),
                "title": clean_display_text(r["canonical_title"] or r["title"] or ""),
                "match_key": r["match_key"],
                "ranks": {s: None for s in UI_SOURCES},
            },
        )
        # Prefer lower (better) rank if duplicate somehow
        prev = entry["ranks"][ui]
        rank = int(r["rank"])
        if prev is None or rank < prev:
            entry["ranks"][ui] = rank
        # Prefer non-empty display names from higher-ranked sources occasionally
        if r["artist"] and (not entry["artist"] or entry["ranks"][ui] == rank):
            # keep canonical; only fill if empty
            pass
    return by_song


def blend_day(by_song: dict[int, dict[str, Any]]) -> list[dict[str, Any]]:
    scored: list[tuple[float, int, dict[str, Any]]] = []
    for sid, meta in by_song.items():
        ranks = meta["ranks"]
        if all(v is None for v in ranks.values()):
            continue
        score = blended_score(ranks)
        scored.append((score, sid, meta))
    scored.sort(key=lambda t: (t[0], t[1]))
    out: list[dict[str, Any]] = []
    for i, (score, sid, meta) in enumerate(scored[:TOP_N], start=1):
        ranks = {s: meta["ranks"][s] for s in UI_SOURCES}
        present = [s for s in UI_SOURCES if ranks[s] is not None]
        out.append(
            {
                "rank": i,
                "song_db_id": sid,
                "song_id": song_id_for(sid),
                "title": meta["title"],
                "artist": meta["artist"],
                "blended_score": round(score, 6),
                "source_ranks": ranks,
                "source_overlap": len(present),
                "sources_present": present,
                "apple_shazam_gap": (
                    None
                    if ranks["apple"] is None or ranks["shazam"] is None
                    else ranks["apple"] - ranks["shazam"]
                ),
            }
        )
    return out


def dominant_artists(rows: list[dict[str, Any]], limit: int = 6) -> list[dict[str, Any]]:
    m: dict[str, dict[str, Any]] = {}
    for r in rows:
        a = r["artist"]
        if a not in m:
            m[a] = {"artist": a, "song_count": 1, "best_rank": r["rank"]}
        else:
            m[a]["song_count"] += 1
            m[a]["best_rank"] = min(m[a]["best_rank"], r["rank"])
    return sorted(m.values(), key=lambda x: (-x["song_count"], x["best_rank"]))[:limit]


def pick_hero(chart: list[dict[str, Any]]) -> dict[str, Any]:
    """Biggest positive climber; else best debut (lowest rank); else chart[0].

    Never treat movement 0 / null as a climb — callers and the web re-check
    kind so a debut is labeled as debut, not "This week's climber".
    """
    if not chart:
        raise ValueError("empty chart — cannot pick hero")
    climbers = [r for r in chart if isinstance(r.get("movement"), int) and r["movement"] > 0]
    if climbers:
        return max(climbers, key=lambda r: (r["movement"], -r["rank"]))
    debuts = [r for r in chart if r.get("is_new")]
    if debuts:
        return min(debuts, key=lambda r: r["rank"])
    return chart[0]


def build_page_bundle(
    db_path: Path,
    *,
    country: str = DEFAULT_COUNTRY,
) -> dict[str, Any]:
    country = country.upper()
    if country not in LIVE_COUNTRIES:
        raise ValueError(
            f"Live export supports {', '.join(LIVE_COUNTRIES)} (got {country}). "
            "Sync that territory first, or extend LIVE_COUNTRIES after verifying fetchers."
        )

    conn = _connect(db_path)
    try:
        dates = list_chart_dates(conn, country=country)
        if not dates:
            raise RuntimeError(
                f"No successful daily sync runs for {country} in {db_path}"
            )

        # Per-date blended charts
        day_charts: list[tuple[str, list[dict[str, Any]]]] = []
        for d in dates:
            by_song = merge_songs_by_alias(
                load_source_ranks_for_date(conn, d, country=country)
            )
            day_charts.append((d, blend_day(by_song)))

        # History tracking across dates
        history: dict[int, list[int | None]] = defaultdict(list)
        ever: dict[int, bool] = defaultdict(bool)
        appearances: dict[int, list[dict[str, Any]]] = defaultdict(list)
        meta_by_id: dict[int, dict[str, str]] = {}

        enriched_days: list[tuple[str, list[dict[str, Any]]]] = []
        for d, chart in day_charts:
            prev_ranks = {
                r["_song_db_id"]: r["rank"] for r in (enriched_days[-1][1] if enriched_days else [])
            }
            present_ids = {r["song_db_id"] for r in chart}
            rows_out: list[dict[str, Any]] = []
            for r in chart:
                sid = r["song_db_id"]
                meta_by_id[sid] = {"title": r["title"], "artist": r["artist"]}
                prev_r = prev_ranks.get(sid)
                was_ever = ever[sid]
                is_new = prev_r is None and not was_ever
                is_reentry = prev_r is None and was_ever
                # provisional hist including today
                hist_so_far = history[sid] + [r["rank"]]
                peak = min(x for x in hist_so_far if x is not None)
                row = {
                    "rank": r["rank"],
                    "song_id": r["song_id"],
                    "title": r["title"],
                    "artist": r["artist"],
                    "blended_score": r["blended_score"],
                    "source_ranks": r["source_ranks"],
                    "movement": None if prev_r is None else prev_r - r["rank"],
                    "is_new": is_new,
                    "is_reentry": is_reentry,
                    "weeks_on_chart": sum(1 for x in hist_so_far if x is not None),
                    "peak_rank": peak,
                    "rank_history": hist_so_far[-12:],
                    "source_overlap": r["source_overlap"],
                    "sources_present": r["sources_present"],
                    "rise_velocity": rise_velocity(hist_so_far),
                    "apple_shazam_gap": r["apple_shazam_gap"],
                    "_synthetic": False,
                    "_song_db_id": sid,
                }
                rows_out.append(row)
                iso = date.fromisoformat(d).isocalendar()
                appearances[sid].append(
                    {
                        "year": iso.year,
                        "week": iso.week,
                        "chart_date": d,
                        "rank": r["rank"],
                    }
                )

            # Append history for ALL songs seen so far (null if absent today)
            all_known = set(history.keys()) | present_ids
            present_map = {r["song_db_id"]: r["rank"] for r in chart}
            for sid in all_known:
                history[sid].append(present_map.get(sid))
                if present_map.get(sid) is not None:
                    ever[sid] = True

            # Refresh weeks/peak/history/velocity from full history
            for row in rows_out:
                sid = row["_song_db_id"]
                h = history[sid]
                # Count distinct ISO weeks (daily sync can emit multiple dates per week)
                row["weeks_on_chart"] = len(
                    {(a["year"], a["week"]) for a in appearances.get(sid, [])}
                )
                row["rank_history"] = h[-12:]
                row["peak_rank"] = min(x for x in h if x is not None)
                row["rise_velocity"] = rise_velocity(h)

            enriched_days.append((d, rows_out))

        latest_date, latest_chart = enriched_days[-1]
        # Strip internal key before shipping
        for row in latest_chart:
            row.pop("_song_db_id", None)

        latest_dt = date.fromisoformat(latest_date)
        iso = latest_dt.isocalendar()
        week_label = f"שבוע {iso.week}" if country == "IL" else f"Week {iso.week}"

        latest_week = {
            "_synthetic": False,
            "_label": f"Live {country} chart from SQLite ({latest_date})",
            "country": country,
            "week": iso.week,
            "year": iso.year,
            "week_label": week_label,
            "chart_date": latest_date,
            "chart_date_display": f"{latest_dt.day}.{latest_dt.month}.{latest_dt.year}",
            "sources": list(UI_SOURCES),
            "blend": {
                "formula": "avg_normalized_ranks",
                "chart_size": CHART_SIZE,
                "penalty_rank": PENALTY_RANK,
                "top_n": TOP_N,
            },
            "chart": latest_chart,
        }

        newcomers = [r for r in latest_chart if r.get("is_new") or r.get("is_reentry")][:8]
        droppers = sorted(
            [r for r in latest_chart if isinstance(r.get("movement"), int) and r["movement"] < 0],
            key=lambda r: r["movement"],
        )[:8]
        long_runners = sorted(
            latest_chart, key=lambda r: (-r["weeks_on_chart"], r["rank"])
        )[:8]
        hero = pick_hero(latest_chart)

        songs_index: list[dict[str, Any]] = []
        for sid, h in history.items():
            if not any(x is not None for x in h):
                continue
            meta = meta_by_id.get(sid)
            if not meta:
                # song only appeared in earlier days — pull names from DB
                row = conn.execute(
                    "SELECT canonical_artist, canonical_title FROM songs WHERE id=?",
                    (sid,),
                ).fetchone()
                if not row:
                    continue
                meta = {
                    "artist": clean_display_text(row["canonical_artist"] or ""),
                    "title": clean_display_text(row["canonical_title"] or ""),
                }
            apps = dedupe_appearances_by_week(appearances.get(sid, []))
            songs_index.append(
                {
                    "song_id": song_id_for(sid),
                    "title": meta["title"],
                    "artist": meta["artist"],
                    "weeks_on_chart": len(apps) if apps else sum(1 for x in h if x is not None),
                    "peak_rank": min(x for x in h if x is not None),
                    "latest_rank": next((x for x in reversed(h) if x is not None), None),
                    "rank_history": h[-12:],
                    "appearances": apps,
                    "_synthetic": False,
                }
            )
        songs_index.sort(
            key=lambda s: (
                s["latest_rank"] is None,
                s["latest_rank"] if s["latest_rank"] is not None else 999,
                s["song_id"],
            )
        )

        generated_at = datetime.now(timezone.utc).astimezone().isoformat(timespec="seconds")
        manifest = {
            "_synthetic": False,
            "_label": f"Live {country} manifest from SQLite",
            "generated_at": generated_at,
            "purpose": "Static PageBundle for Vite — regenerated after nightly sync.",
            "gate": "LIVE_SQLITE",
            "country": country,
            "chart_dates": dates,
            "latest": {
                "year": iso.year,
                "week": iso.week,
                "chart_date": latest_date,
                "hero_song_id": hero["song_id"],
            },
            "blend_formula": {
                "name": "avg_normalized_ranks",
                "description": (
                    "score=rank/CHART_SIZE if present else PENALTY_RANK/CHART_SIZE; "
                    "blend=mean(apple,shazam,kworb); sort asc; top 50. "
                    "DB source 'spotify' mapped to UI 'kworb'."
                ),
                "chart_size": CHART_SIZE,
                "penalty_rank": PENALTY_RANK,
                "sources": list(UI_SOURCES),
                "weights": "equal",
            },
        }

        return {
            "_synthetic": False,
            "_label": f"Live {country} PageBundle from data/charts.sqlite",
            "country": country,
            "manifest": manifest,
            "latest_week": latest_week,
            "hero": hero,
            "sections": {
                "newcomers": newcomers,
                "droppers": droppers,
                "long_runners": long_runners,
                "dominant_artists": dominant_artists(latest_chart),
            },
            "songs_index": songs_index,
        }
    finally:
        conn.close()


def default_out_path(country: str = DEFAULT_COUNTRY) -> Path:
    return ROOT / "web" / "src" / "data" / "live" / f"{country.upper()}.json"


def export_page_bundle(
    db_path: Path | None = None,
    *,
    country: str = DEFAULT_COUNTRY,
    out_path: Path | None = None,
) -> Path:
    db = Path(db_path) if db_path else ROOT / "data" / "charts.sqlite"
    out = Path(out_path) if out_path else default_out_path(country)
    bundle = build_page_bundle(db, country=country)
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(json.dumps(bundle, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return out
