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

# Unmatched trailing quote left by broken scrape titles, e.g. '...תשפו)"'
_TRAILING_QUOTE_NOISE = re.compile(r'["\u201c\u201d]+$')
# Trailing catalog/star junk, e.g. 'דילן - 3898*'
_TRAILING_STAR = re.compile(r"\*+$")
# Leading/trailing straight or curly quotes wrapping the whole string
_WRAP_QUOTES = re.compile(r'^["\u201c\u201d\']+|["\u201c\u201d\']+$')

# Safe Hebrew ↔ Latin artist aliases for merge/dedupe (normalized form → key).
# Only high-confidence same-person pairs that otherwise split match_key.
_ARTIST_ALIASES: dict[str, str] = {
    "רואי אדם": "roei adam",
    "roei adam": "roei adam",
    "איתי לוי": "itay levi",
    "itay levi": "itay levi",
    "itay levy": "itay levi",
}


def split_artist_title(combined: str) -> tuple[str, str]:
    """Split 'Artist - Title' (first ' - ' only)."""
    parts = ARTIST_TITLE_SPLIT.split(combined.strip(), maxsplit=1)
    if len(parts) == 2:
        return parts[0].strip(), parts[1].strip()
    return "", combined.strip()


def clean_display_text(value: str) -> str:
    """Strip scrape junk from display titles/artists without changing meaning."""
    if not value:
        return ""
    text = unicodedata.normalize("NFKC", value).strip()
    text = _WRAP_QUOTES.sub("", text).strip()
    text = _TRAILING_QUOTE_NOISE.sub("", text).strip()
    text = _TRAILING_STAR.sub("", text).strip()
    # Drop a lone unmatched closing quote stuck after a paren block
    if text.count('"') == 1 and text.endswith('"'):
        text = text[:-1].rstrip()
    text = _WS.sub(" ", text).strip()
    return text


def normalize_text(value: str) -> str:
    if not value:
        return ""
    text = unicodedata.normalize("NFKC", value).lower().strip()
    text = _PARENS.sub(" ", text)
    text = _FEAT.sub(" ", text)
    text = _NON_ALNUM.sub(" ", text)
    text = _WS.sub(" ", text).strip()
    return text


def artist_merge_key(artist: str) -> str:
    """Canonical artist key for safe cross-script merge (aliases + normalize)."""
    cleaned = clean_display_text(artist)
    # Multi-artist: normalize each segment split on common joiners
    parts = re.split(r"\s*[,&/]\s*|\s+\band\b\s+", cleaned, flags=re.IGNORECASE)
    keys: list[str] = []
    for part in parts:
        n = normalize_text(part)
        if not n:
            continue
        keys.append(_ARTIST_ALIASES.get(n, n))
    return " ".join(sorted(keys)) if keys else normalize_text(cleaned)


def merge_key(artist: str, title: str) -> str:
    """Key used at export to collapse safe duplicates (same song, split IDs)."""
    t = normalize_text(clean_display_text(title))
    a = artist_merge_key(artist)
    return f"{a}::{t}"


def match_key(artist: str, title: str) -> str:
    """Stable cross-source key used for song matching."""
    a = normalize_text(artist)
    t = normalize_text(title)
    # Prefer aliased artist so future syncs land on one song row
    a = _ARTIST_ALIASES.get(a, a)
    return f"{a}::{t}"
