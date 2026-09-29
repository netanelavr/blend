from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path

from dotenv import load_dotenv

load_dotenv()

ROOT = Path(__file__).resolve().parents[2]


@dataclass(frozen=True)
class Settings:
    db_path: Path
    archive_dir: Path
    user_agent: str
    chart_date: str | None
    force: bool
    sources: tuple[str, ...]
    include_weekly: bool
    request_timeout: float = 45.0

    @classmethod
    def from_env(cls) -> "Settings":
        sources_raw = os.getenv("IMC_SOURCES", "apple,shazam,spotify")
        sources = tuple(s.strip().lower() for s in sources_raw.split(",") if s.strip())
        return cls(
            db_path=Path(os.getenv("IMC_DB_PATH", str(ROOT / "data" / "charts.sqlite"))),
            archive_dir=Path(os.getenv("IMC_ARCHIVE_DIR", str(ROOT / "archives"))),
            user_agent=os.getenv(
                "IMC_USER_AGENT",
                "israel-music-charts/0.1 (+https://github.com/netanelavr/israel-music-charts; personal non-commercial)",
            ),
            chart_date=os.getenv("IMC_CHART_DATE") or None,
            force=os.getenv("IMC_FORCE", "0") in {"1", "true", "True", "yes"},
            sources=sources or ("apple", "shazam", "spotify"),
            include_weekly=os.getenv("IMC_INCLUDE_WEEKLY", "1")
            in {"1", "true", "True", "yes"},
        )


# Source endpoints
APPLE_MOST_PLAYED_URL = (
    "https://rss.applemarketingtools.com/api/v2/il/music/most-played/100/songs.json"
)
SHAZAM_CSV_URL = "https://www.shazam.com/services/charts/csv/top-200/israel"
SHAZAM_KWORB_URL = "https://kworb.net/charts/shazam/il.html"
SPOTIFY_KWORB_DAILY_URL = "https://kworb.net/spotify/country/il_daily.html"
SPOTIFY_KWORB_WEEKLY_URL = "https://kworb.net/spotify/country/il_weekly.html"
