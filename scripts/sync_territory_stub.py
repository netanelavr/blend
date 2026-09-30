#!/usr/bin/env python3
"""STUB — territory-aware sync scaffold (FIXTURES_ONLY gate).

Real network fetch is disabled while FIXTURES_ONLY=1. This module documents
the intended per-territory fetch surface for Apple + Shazam + kworb.

Usage (future, after Gate 1):
  python3 scripts/sync_territory_stub.py --country IL
  python3 scripts/sync_territory_stub.py --country US --sources apple,shazam,kworb
"""
from __future__ import annotations
import argparse
import os
import sys

FIXTURES_ONLY = os.getenv("FIXTURES_ONLY", "1") == "1"
SOURCES = ("apple", "shazam", "kworb")

# Placeholder URL templates keyed by source + ISO territory (lowercase).
# Replace with live fetchers post–Gate 1; do not call these under FIXTURES_ONLY.
URL_TEMPLATES = {
    "apple": "https://rss.applemarketingtools.com/api/v2/{territory}/music/most-played/100/songs.json",
    "shazam": "https://kworb.net/charts/shazam/{territory}.html",
    "kworb": "https://kworb.net/spotify/country/{territory}_weekly.html",
}


def main() -> int:
    p = argparse.ArgumentParser(description="Territory sync stub (no network under FIXTURES_ONLY)")
    p.add_argument("--country", required=True, help="ISO 3166-1 alpha-2, e.g. IL")
    p.add_argument("--sources", default=",".join(SOURCES), help="Comma list: apple,shazam,kworb")
    args = p.parse_args()
    country = args.country.upper()
    sources = [s.strip() for s in args.sources.split(",") if s.strip()]
    print(f"country={country} sources={sources} FIXTURES_ONLY={FIXTURES_ONLY}")
    if FIXTURES_ONLY:
        print("Refusing network sync — FIXTURES_ONLY=1. Use fixtures/countries/{CODE}/.")
        return 0
    for src in sources:
        if src not in URL_TEMPLATES:
            print(f"unknown source: {src}", file=sys.stderr)
            return 2
        terr = country.lower()
        print(f"would fetch {src}: {URL_TEMPLATES[src].format(territory=terr)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
