from __future__ import annotations

import argparse
import json
import logging
import sys

from pulse_charts import __version__
from pulse_charts.config import LIVE_COUNTRIES, Settings, normalize_countries
from pulse_charts.db import connect
from pulse_charts.sync import run_sync


def build_parser() -> argparse.ArgumentParser:
    p = argparse.ArgumentParser(
        prog="pulse-charts",
        description="Nightly music charts sync (Apple / Shazam / Spotify-via-kworb).",
    )
    p.add_argument("--version", action="version", version=f"%(prog)s {__version__}")
    sub = p.add_subparsers(dest="command", required=True)

    sync = sub.add_parser("sync", help="Fetch charts and upsert into SQLite")
    sync.add_argument("--date", dest="chart_date", help="Chart date YYYY-MM-DD (default: today Asia/Jerusalem)")
    sync.add_argument("--force", action="store_true", help="Re-fetch even if already synced for the date")
    sync.add_argument(
        "--sources",
        help="Comma list: apple,shazam,spotify (alias: kworb→spotify). Default from env / all.",
    )
    sync.add_argument(
        "--country",
        help="Single ISO territory (e.g. IL). Overrides IMC_COUNTRY.",
    )
    sync.add_argument(
        "--countries",
        help=(
            "Comma list of territories to sync sequentially "
            f"(default: IMC_COUNTRIES or {','.join(LIVE_COUNTRIES)})."
        ),
    )
    sync.add_argument("--no-weekly", action="store_true", help="Skip Spotify weekly snapshot")
    sync.add_argument("--db", help="SQLite path override")
    sync.add_argument("-v", "--verbose", action="store_true")

    status = sub.add_parser("status", help="Show recent sync_runs from the DB")
    status.add_argument("--db", help="SQLite path override")
    status.add_argument("--limit", type=int, default=20)
    status.add_argument("--country", help="Filter by territory code")

    export = sub.add_parser(
        "export-page",
        help="Export live PageBundle JSON from SQLite (for Vite static import)",
    )
    export.add_argument(
        "--country",
        default="IL",
        help=f"Territory code ({', '.join(LIVE_COUNTRIES)})",
    )
    export.add_argument(
        "--countries",
        help="Comma list — export each live territory to web/src/data/live/{CC}.json",
    )
    export.add_argument("--db", help="SQLite path override")
    export.add_argument(
        "--out",
        help="Output JSON path (default: web/src/data/live/{COUNTRY}.json); single-country only",
    )
    export.add_argument("-v", "--verbose", action="store_true")

    return p


def sync_exit_code(fail_countries: list[str], max_failures: int, critical: set[str]) -> int:
    """Fail only when a critical country fails or more than max_failures countries fail."""
    if any(cc in critical for cc in fail_countries) or len(fail_countries) > max_failures:
        return 1
    return 0


def _apply_common_db(settings: Settings, args: argparse.Namespace) -> Settings:
    from dataclasses import replace
    from pathlib import Path

    if getattr(args, "db", None):
        settings = replace(settings, db_path=Path(args.db))
    return settings


def main(argv: list[str] | None = None) -> int:
    parser = build_parser()
    args = parser.parse_args(argv)

    logging.basicConfig(
        level=logging.DEBUG if getattr(args, "verbose", False) else logging.INFO,
        format="%(asctime)s %(levelname)s %(name)s: %(message)s",
    )

    settings = Settings.from_env()
    from dataclasses import replace
    import os

    if getattr(args, "chart_date", None):
        settings = replace(settings, chart_date=args.chart_date)
    if getattr(args, "force", False):
        settings = replace(settings, force=True)
    if getattr(args, "sources", None):
        from pulse_charts.config import normalize_sources

        settings = replace(settings, sources=normalize_sources(args.sources))
    if getattr(args, "no_weekly", False):
        settings = replace(settings, include_weekly=False)
    settings = _apply_common_db(settings, args)

    if args.command == "sync":
        if getattr(args, "country", None) and getattr(args, "countries", None):
            parser.error("pass --country or --countries, not both")
        if getattr(args, "country", None):
            countries = (args.country.upper(),)
        elif getattr(args, "countries", None):
            countries = normalize_countries(args.countries)
        else:
            # Prefer IMC_COUNTRIES when set; else single IMC_COUNTRY / default IL
            # for backward-compatible one-territory runs. Shell nightly uses --countries.
            if os.getenv("IMC_COUNTRIES"):
                countries = normalize_countries(os.getenv("IMC_COUNTRIES"))
            else:
                countries = (settings.country.upper(),)

        all_summaries: list[dict] = []
        country_gap = float(os.getenv("IMC_COUNTRY_GAP", "2.0"))
        max_failures = int(os.getenv("IMC_MAX_COUNTRY_FAILURES", "3"))
        critical = set(normalize_countries(os.getenv("IMC_CRITICAL_COUNTRIES") or "IL"))
        total = len(countries)
        ok_countries: list[str] = []
        fail_countries: list[str] = []
        # Line-buffer stdout so GitHub Actions shows progress promptly.
        try:
            sys.stdout.reconfigure(line_buffering=True)  # type: ignore[attr-defined]
        except Exception:  # noqa: BLE001
            pass
        print(f"nightly sync: {total} countries → {','.join(countries)}", flush=True)
        for i, cc in enumerate(countries):
            if i and country_gap > 0:
                import time as _time

                _time.sleep(country_gap)
            print(f"[{i + 1}/{total}] syncing {cc} …", flush=True)
            for h in logging.root.handlers:
                h.flush()
            cc_settings = replace(settings, country=cc)
            summaries = run_sync(cc_settings)
            all_summaries.extend(summaries)
            failed = any(s.get("status") == "error" for s in summaries)
            if failed:
                fail_countries.append(cc)
                print(f"done {cc} fail", flush=True)
            else:
                ok_countries.append(cc)
                print(f"done {cc} ok", flush=True)
            sys.stdout.flush()
            for h in logging.root.handlers:
                h.flush()
        print(
            f"summary: {len(ok_countries)} ok, {len(fail_countries)} fail / {total} countries",
            flush=True,
        )
        if fail_countries:
            print(f"failed: {','.join(fail_countries)}", flush=True)
        exit_code = sync_exit_code(fail_countries, max_failures, critical)
        if fail_countries and exit_code == 0:
            logging.warning(
                "isolated country failures tolerated (max %d, critical %s): %s",
                max_failures,
                ",".join(sorted(critical)),
                ",".join(fail_countries),
            )
        print(
            json.dumps(
                {"countries": list(countries), "summaries": all_summaries},
                ensure_ascii=False,
                indent=2,
            ),
            flush=True,
        )
        return exit_code

    if args.command == "status":
        conn = connect(settings.db_path)
        if getattr(args, "country", None):
            rows = conn.execute(
                "SELECT id, country, source, chart_type, chart_date, status, row_count, source_detail, fetched_at, error "
                "FROM sync_runs WHERE country=? ORDER BY id DESC LIMIT ?",
                (args.country.upper(), args.limit),
            ).fetchall()
        else:
            rows = conn.execute(
                "SELECT id, country, source, chart_type, chart_date, status, row_count, source_detail, fetched_at, error "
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

    if args.command == "export-page":
        from pathlib import Path

        from pulse_charts.export_page_bundle import export_page_bundle

        if getattr(args, "countries", None):
            countries = normalize_countries(args.countries)
            if args.out:
                parser.error("--out cannot be combined with --countries")
        else:
            countries = (args.country.upper(),)

        results = []
        for cc in countries:
            out = export_page_bundle(
                settings.db_path,
                country=cc,
                out_path=Path(args.out) if args.out else None,
            )
            bundle = json.loads(out.read_text(encoding="utf-8"))
            top = [
                {"rank": r["rank"], "title": r["title"], "artist": r["artist"]}
                for r in bundle["latest_week"]["chart"][:10]
            ]
            results.append(
                {
                    "out": str(out),
                    "country": bundle["country"],
                    "_synthetic": bundle["_synthetic"],
                    "chart_date": bundle["latest_week"]["chart_date"],
                    "rows": len(bundle["latest_week"]["chart"]),
                    "songs_index": len(bundle["songs_index"]),
                    "hero": {
                        "title": bundle["hero"]["title"],
                        "artist": bundle["hero"]["artist"],
                        "rank": bundle["hero"]["rank"],
                        "movement": bundle["hero"].get("movement"),
                    },
                    "top10": top,
                }
            )
        print(json.dumps(results if len(results) > 1 else results[0], ensure_ascii=False, indent=2))
        return 0

    parser.error(f"unknown command {args.command}")
    return 2


if __name__ == "__main__":
    raise SystemExit(main())
