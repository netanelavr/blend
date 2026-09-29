from __future__ import annotations

import argparse
import json
import logging
import sys

from israel_music_charts import __version__
from israel_music_charts.config import Settings
from israel_music_charts.db import connect
from israel_music_charts.sync import run_sync


def build_parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(
        prog="israel-music-charts",
        description="Nightly Israel music charts sync (Apple / Shazam / Spotify-via-kworb).",
    )
    p.add_argument("--version", action="version", version=f"%(prog)s {__version__}")
    sub = p.add_subparsers(dest="command", required=True)

    sync = sub.add_parser("sync", help="Fetch charts and upsert into SQLite")
    sync.add_argument("--date", dest="chart_date", help="Chart date YYYY-MM-DD (default: today Asia/Jerusalem)")
    sync.add_argument("--force", action="store_true", help="Re-fetch even if already synced for the date")
    sync.add_argument(
        "--sources",
        help="Comma list: apple,shazam,spotify (default from env / all)",
    )
    sync.add_argument("--no-weekly", action="store_true", help="Skip Spotify weekly snapshot")
    sync.add_argument("--db", help="SQLite path override")
    sync.add_argument("-v", "--verbose", action="store_true")

    status = sub.add_parser("status", help="Show recent sync_runs from the DB")
    status.add_argument("--db", help="SQLite path override")
    status.add_argument("--limit", type=int, default=20)

    return p


def main(argv: list[str] | None = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)

    logging.basicConfig(
        level=logging.DEBUG if getattr(args, "verbose", False) else logging.INFO,
        format="%(asctime)s %(levelname)s %(name)s: %(message)s",
    )

    settings = Settings.from_env()
    # Apply CLI overrides via a shallow rebuild
    from dataclasses import replace

    if getattr(args, "chart_date", None):
        settings = replace(settings, chart_date=args.chart_date)
    if getattr(args, "force", False):
        settings = replace(settings, force=True)
    if getattr(args, "sources", None):
        sources = tuple(s.strip().lower() for s in args.sources.split(",") if s.strip())
        settings = replace(settings, sources=sources)
    if getattr(args, "no_weekly", False):
        settings = replace(settings, include_weekly=False)
    if getattr(args, "db", None):
        from pathlib import Path

        settings = replace(settings, db_path=Path(args.db))

    if args.command == "sync":
        summaries = run_sync(settings)
        print(json.dumps({"summaries": summaries}, ensure_ascii=False, indent=2))
        errors = [s for s in summaries if s.get("status") == "error"]
        return 1 if errors else 0

    if args.command == "status":
        conn = connect(settings.db_path)
        rows = conn.execute(
            "SELECT id, source, chart_type, chart_date, status, row_count, source_detail, fetched_at, error "
            "FROM sync_runs ORDER BY id DESC LIMIT ?",
            (args.limit,),
        ).fetchall()
        print(
            json.dumps(
                {"runs": [dict(r) for r in rows], "db": str(settings.db_path)},
                ensure_ascii=False,
                indent=2,
            )
        )
        return 0

    parser.error(f"unknown command {args.command}")
    return 2


if __name__ == "__main__":
    raise SystemExit(main())
