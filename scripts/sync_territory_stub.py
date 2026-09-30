#!/usr/bin/env python3
"""STUB — legacy territory URL preview (prefer real sync).

Production sync is country-aware via:
  python -m israel_music_charts sync --countries IL,US,GB

This stub still refuses network when FIXTURES_ONLY=1 and only prints URL
templates. Kept for local URL checks; do not use it for production data.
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
