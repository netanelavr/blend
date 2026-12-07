# 🔴 Blend

**the real weekly chart**

[![Blend](web/public/og.png)](https://blend-music-charts.vercel.app/)

**[Live → blend-music-charts.vercel.app](https://blend-music-charts.vercel.app/)**

Nightly archive of what people actually listen to — blended into one Top-50 story from **Apple Music × Shazam × Spotify**.

---

## What it is

Blend merges three public charts into a single weekly ranking, with movement, peaks, weeks-on-chart, and source overlap. Live from nightly sync for **57 territories** that pass Apple + Shazam + Spotify/kworb verification (see `LIVE_COUNTRIES`). Dual cron (01:00 + 03:15 UTC) because the GitHub schedule is best-effort; catch-up is idempotent.

| Source | Role |
|---|---|
| **Apple Music** | Most-played per territory |
| **Shazam** | Weekly tags / chart export |
| **Spotify** | Streaming ranks via [kworb](https://kworb.net) |

Free public routes only. One polite fetch per source per territory per day.

## Stack

- **Vite + React** frontend (`web/`)
- **Vercel** static hosting
- **Python** sync → SQLite → JSON export for the page

```bash
cd web && npm install && npm run dev
```

### Python sync (local)

Requires Python 3.12.

```bash
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env            # optional overrides (IMC_* variables)

# Optional: start from the latest nightly DB instead of an empty one
gh release download data-latest -p charts.sqlite -D data

PYTHONPATH=src python -m pulse_charts sync --countries IL -v
PYTHONPATH=src python -m pulse_charts status --limit 10
PYTHONPATH=src python -m pulse_charts export-page --countries IL   # writes web/src/data/live/IL.json
```

The SQLite DB (`data/charts.sqlite`) is not tracked in git. The nightly workflow
(`.github/workflows/nightly-sync.yml`) restores it from the `data-latest` GitHub
Release asset, syncs, exports the per-country JSON the site reads, commits only
that JSON, and uploads the updated DB back to the release.

### Naming

The product is **Blend**. Some internal identifiers keep earlier names for
compatibility: the Python package `pulse_charts`, the `IMC_*` environment
variables (used by the workflow), and `chart-pulse-*` browser localStorage keys.

Repo: [github.com/netanelavr/blend](https://github.com/netanelavr/blend)

## Discoverability

Site ships `robots.txt` + `sitemap.xml` and indexable meta/OG. Manual: verify the property in [Google Search Console](https://search.google.com/search-console) and submit `https://blend-music-charts.vercel.app/sitemap.xml`.

## License

MIT

Chart data is © its respective sources (Apple Music RSS, Shazam, kworb/Spotify). The MIT license covers the code only.
