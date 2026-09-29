from __future__ import annotations

import re
import unicodedata

# Common separators between artist and title on scraped pages
ARTIST_TITLE_SPLIT = re.compile(r"\s+-\s+")

# Noise to strip for matching
_PARENS = re.compile(r"[\(\[\{].*?[\)\]\}]")
_FEAT = re.compile(
    r"\b(feat\.?|ft\.?|featuring|with|x|vs\.?)\b.*$",
    re.IGNORECASE,
)
_NON_ALNUM = re.compile(r"[^\w\s]+", re.UNICODE)
_WS = re.compile(r"\s+")


def split_artist_title(combined: str) -> tuple[str, str]:
    """Split 'Artist - Title' (first ' - ' only)."""
    parts = ARTIST_TITLE_SPLIT.split(combined.strip(), maxsplit=1)
    if len(parts) == 2:
        return parts[0].strip(), parts[1].strip()
    return "", combined.strip()


def normalize_text(value: str) -> str:
    if not value:
        return ""
    text = unicodedata.normalize("NFKC", value).lower().strip()
    text = _PARENS.sub(" ", text)
    text = _FEAT.sub(" ", text)
    text = _NON_ALNUM.sub(" ", text)
    text = _WS.sub(" ", text).strip()
    return text


def match_key(artist: str, title: str) -> str:
    """Stable cross-source key used for song matching."""
    a = normalize_text(artist)
    t = normalize_text(title)
    return f"{a}::{t}"
