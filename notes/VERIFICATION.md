# Source verification — 2026-09-29 (Asia/Jerusalem)

Machine-readable companion: `source-verification.json`.

## Apple Music Israel (primary)

| Field | Value |
|-------|-------|
| URL | `https://rss.applemarketingtools.com/api/v2/il/music/most-played/100/songs.json` |
| HTTP | **200** |
| Rows | 100 |
| Hebrew | OK |
| Sample #1 | Ofek Adanek — נתתי לך בית |

Also verified (legacy, not primary): `https://itunes.apple.com/il/rss/topsongs/limit=100/json` → 200.

Cadence: daily most-played. No official weekly Apple Marketing Tools songs chart used in Phase 1.

## Shazam Israel

### Official CSV (primary URL, currently blocked from datacenter egress)

| Field | Value |
|-------|-------|
| URL | `https://www.shazam.com/services/charts/csv/top-200/israel` |
| HTTP | **405** (Varnish Error 54113 — Not allowed) |
| Notes | Confirmed via `curl` on the box and WebFetch. GitHub Actions runners are also datacenter IPs, so the same block is expected. |

### kworb Shazam mirror (automatic fallback)

| Field | Value |
|-------|-------|
| URL | `https://kworb.net/charts/shazam/il.html` |
| HTTP | **200** |
| Rows | ~200 |
| Hebrew | OK |
| Sample #1 | SIENNA SPIRO — Great Expectation |
| Sample #3 | Ofek Adanek — נתתי לך בית |

## Spotify Israel = kworb ONLY

Spotify Developer / official charts API is **abandoned permanently** (historical 403). Phase 1 never calls Spotify APIs.

| Chart | URL | HTTP | Rows |
|-------|-----|------|------|
| Daily | `https://kworb.net/spotify/country/il_daily.html` | 200 | 200 |
| Weekly | `https://kworb.net/spotify/country/il_weekly.html` | 200 | 200 |

Evidence also in `kworb-spotify-verify.json` (gate 0).

## Runtime notes from first local sync (same day)

- Apple Marketing Tools occasionally returned **504** via the `rss.marketingtools.apple.com` redirect; fetcher retries and falls back to `https://itunes.apple.com/il/rss/topsongs/limit=100/json`.
- Shazam official CSV is **intermittent**: sometimes **200** + 200 CSV rows (as in the successful first sync), sometimes **405** Varnish 54113. Fetcher tries CSV first, then kworb HTML.
- Idempotency confirmed: second sync skipped successful source/day rows without re-fetching.
