from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path

from dotenv import load_dotenv

load_dotenv()

ROOT = Path(__file__).resolve().parents[2]

# Frontend / schema uses "kworb"; DB + fetchers use "spotify". Accept both.
_SOURCE_ALIASES = {
    "kworb": "spotify",
}

# Territories with production-ready Apple + Shazam + Spotify/kworb fetchers
# (verified live 2026-10-01; matches UI picker).
LIVE_COUNTRIES: tuple[str, ...] = ("IL", "AE", "AR", "AT", "AU", "BE", "BG", "BR", "BY", "CA", "CH", "CL", "CO", "CR", "CZ", "DE", "DK", "EC", "EG", "ES", "FI", "FR", "GB", "GR", "HU", "ID", "IE", "IN", "IT", "JP", "KR", "KZ", "MA", "MX", "MY", "NG", "NL", "NO", "NZ", "PE", "PH", "PL", "PT", "RO", "RU", "SA", "SE", "SG", "TH", "TR", "TW", "UA", "US", "UY", "VE", "VN", "ZA")

# Shazam CSV path segment (www.shazam.com/services/charts/csv/top-200/{slug})
SHAZAM_CSV_SLUG: dict[str, str] = {
    "AE": "united-arab-emirates",
    "AR": "argentina",
    "AT": "austria",
    "AU": "australia",
    "BE": "belgium",
    "BG": "bulgaria",
    "BR": "brazil",
    "BY": "belarus",
    "CA": "canada",
    "CH": "switzerland",
    "CL": "chile",
    "CO": "colombia",
    "CR": "costa-rica",
    "CZ": "czechia",
    "DE": "germany",
    "DK": "denmark",
    "EG": "egypt",
    "ES": "spain",
    "FI": "finland",
    "FR": "france",
    "GB": "united-kingdom",
    "GR": "greece",
    "HU": "hungary",
    "ID": "indonesia",
    "IE": "ireland",
    "IL": "israel",
    "IN": "india",
    "IT": "italy",
    "JP": "japan",
    "KR": "south-korea",
    "KZ": "kazakhstan",
    "MA": "morocco",
    "MX": "mexico",
    "MY": "malaysia",
    "NG": "nigeria",
    "NL": "netherlands",
    "NO": "norway",
    "NZ": "new-zealand",
    "PE": "peru",
    "PH": "philippines",
    "PL": "poland",
    "PT": "portugal",
    "RO": "romania",
    "RU": "russia",
    "SA": "saudi-arabia",
    "SE": "sweden",
    "SG": "singapore",
    "TH": "thailand",
    "UA": "ukraine",
    "US": "united-states",
    "UY": "uruguay",
    "VE": "venezuela",
    "VN": "vietnam",
    "ZA": "south-africa",
}

# kworb Shazam HTML uses "uk" for United Kingdom (not ISO "gb").
SHAZAM_KWORB_TERRITORY: dict[str, str] = {
    "GB": "uk",
}


def normalize_sources(sources_raw: str) -> tuple[str, ...]:
    """Parse comma list; map UI alias kworb → internal spotify; dedupe."""
    out: list[str] = []
    seen: set[str] = set()
    for part in sources_raw.split(","):
        s = part.strip().lower()
        if not s:
            continue
        s = _SOURCE_ALIASES.get(s, s)
        if s not in seen:
            seen.add(s)
            out.append(s)
    return tuple(out)


def normalize_country(code: str | None) -> str:
    c = (code or "IL").strip().upper()
    if len(c) != 2 or not c.isalpha():
        raise ValueError(f"Invalid country code: {code!r}")
    return c


def normalize_countries(raw: str | None) -> tuple[str, ...]:
    """Parse IMC_COUNTRIES / comma list; default LIVE_COUNTRIES."""
    if not raw or not raw.strip():
        return LIVE_COUNTRIES
    out: list[str] = []
    seen: set[str] = set()
    for part in raw.split(","):
        if not part.strip():
            continue
        c = normalize_country(part)
        if c not in seen:
            seen.add(c)
            out.append(c)
    return tuple(out) or LIVE_COUNTRIES


def apple_marketingtools_urls(country: str) -> tuple[str, ...]:
    cc = country.lower()
    return (
        f"https://rss.applemarketingtools.com/api/v2/{cc}/music/most-played/100/songs.json",
        f"https://rss.marketingtools.apple.com/api/v2/{cc}/music/most-played/100/songs.json",
    )


def apple_itunes_topsongs_url(country: str) -> str:
    return f"https://itunes.apple.com/{country.lower()}/rss/topsongs/limit=100/json"


def shazam_csv_url(country: str) -> str:
    slug = SHAZAM_CSV_SLUG.get(country.upper(), country.lower())
    return f"https://www.shazam.com/services/charts/csv/top-200/{slug}"


def shazam_kworb_url(country: str) -> str:
    terr = SHAZAM_KWORB_TERRITORY.get(country.upper(), country.lower())
    return f"https://kworb.net/charts/shazam/{terr}.html"


def spotify_kworb_daily_url(country: str) -> str:
    return f"https://kworb.net/spotify/country/{country.lower()}_daily.html"


def spotify_kworb_weekly_url(country: str) -> str:
    return f"https://kworb.net/spotify/country/{country.lower()}_weekly.html"


@dataclass(frozen=True)
class Settings:
    db_path: Path
    archive_dir: Path
    user_agent: str
    chart_date: str | None
    force: bool
    sources: tuple[str, ...]
    include_weekly: bool
    country: str = "IL"
    request_timeout: float = 45.0

    @classmethod
    def from_env(cls) -> "Settings":
        sources_raw = os.getenv("IMC_SOURCES", "apple,shazam,spotify")
        sources = normalize_sources(sources_raw) or ("apple", "shazam", "spotify")
        # Single-country override; multi-country loops use IMC_COUNTRIES in shell/CLI.
        country = normalize_country(os.getenv("IMC_COUNTRY", "IL"))
        return cls(
            db_path=Path(os.getenv("IMC_DB_PATH", str(ROOT / "data" / "charts.sqlite"))),
            archive_dir=Path(os.getenv("IMC_ARCHIVE_DIR", str(ROOT / "archives"))),
            user_agent=os.getenv(
                "IMC_USER_AGENT",
                "pulse-charts/0.1 (+https://github.com/netanelavr/pulse; personal non-commercial)",
            ),
            chart_date=os.getenv("IMC_CHART_DATE") or None,
            force=os.getenv("IMC_FORCE", "0") in {"1", "true", "True", "yes"},
            sources=sources,
            include_weekly=os.getenv("IMC_INCLUDE_WEEKLY", "1")
            in {"1", "true", "True", "yes"},
            country=country,
        )


# Back-compat IL constants (tests / docs). Prefer URL helpers above.
APPLE_MOST_PLAYED_URL = apple_marketingtools_urls("IL")[0]
SHAZAM_CSV_URL = shazam_csv_url("IL")
SHAZAM_KWORB_URL = shazam_kworb_url("IL")
SPOTIFY_KWORB_DAILY_URL = spotify_kworb_daily_url("IL")
SPOTIFY_KWORB_WEEKLY_URL = spotify_kworb_weekly_url("IL")
