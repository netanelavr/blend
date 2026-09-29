# israel-music-charts

**מה ישראל שומע באמת** — personal, non-commercial portfolio project that syncs Israel music charts nightly into SQLite.

> Phase 1: nightly sync pipeline (live).
> Phase 2: **page against SYNTHETIC fixtures** (parallel to Gate 1 nights).
> Fixtures are gated — they are **not** what ships after the SQLite swap.

## Sources

| Source | How we fetch | Chart types |
|--------|----------------|-------------|
| **Apple Music** | Official Apple Marketing Tools RSS (Israel most-played songs JSON); falls back to iTunes `topsongs` RSS on failure | Daily (top 100) |
| **Shazam** | Official CSV `…/services/charts/csv/top-200/israel` when reachable; **automatic fallback** to [kworb Shazam IL](https://kworb.net/charts/shazam/il.html) | Daily (top ~200) |
| **Spotify** | **kworb only** — [daily](https://kworb.net/spotify/country/il_daily.html) + [weekly](https://kworb.net/spotify/country/il_weekly.html) | Daily + weekly (top 200) |

### Spotify Developer API — not used

The Spotify official charts / Developer API path was **abandoned permanently** after repeated **403** responses. This project does **not** call Spotify APIs. Spotify rankings come exclusively from kworb HTML charts.

### Personal / non-commercial

This is a personal portfolio / research sync. Chart data belongs to the respective platforms; raw responses are archived for reproducibility, not redistribution.

## Verification (2026-09-29, Asia/Jerusalem)

See `notes/VERIFICATION.md` and `notes/source-verification.json`.

| Endpoint | HTTP | Notes |
|----------|------|-------|
| Apple `rss.applemarketingtools.com/.../il/.../100/songs.json` | **200** | 100 rows, Hebrew OK |
| Shazam official CSV | **405** | Varnish Error 54113 from datacenter egress — fallback used |
| kworb Shazam IL | **200** | ~200 rows, Hebrew OK |
| kworb Spotify IL daily/weekly | **200** | 200 rows each, Hebrew OK |

## Stack

- Python 3.11+
- SQLite (`data/charts.sqlite`)
- Raw responses under `archives/<source>/<daily|weekly>/<YYYY-MM-DD>/`
- Normalized upserts + cross-source song matching (`match_key`)
- Idempotent: **one successful fetch per source × chart_type × calendar day** (Asia/Jerusalem date)
- GitHub Actions nightly cron at **01:00 UTC** (~04:00 IDT / ~03:00 IST)

## Quick start (local)

```bash
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt

# One-shot sync for today (Israel calendar)
PYTHONPATH=src python -m israel_music_charts sync -v

# Inspect runs
PYTHONPATH=src python -m israel_music_charts status

# Force re-fetch the same day
PYTHONPATH=src python -m israel_music_charts sync --force

# Or:
./scripts/run_sync.sh -v
```

Optional env vars: copy `.env.example` → `.env`.

## CLI

```text
python -m israel_music_charts sync [--date YYYY-MM-DD] [--force] [--sources apple,shazam,spotify] [--no-weekly]
python -m israel_music_charts status [--limit 20]
```

## GitHub Actions

Workflow: `.github/workflows/nightly-sync.yml`

- Scheduled: `0 1 * * *` (UTC)
- Manual: **Actions → Nightly chart sync → Run workflow**
- Uploads SQLite + archives as artifacts
- Commits updated `data/charts.sqlite` on `main` for consecutive-run proof (Gate 1)

## Schema (SQLite)

- `sync_runs` — idempotent key `(source, chart_type, chart_date)`
- `songs` — canonical matched tracks via normalized `match_key`
- `chart_entries` — ranked rows linked to `songs`

## Phase 2 page (fixtures only)

Vite + React + TypeScript app in `web/`. Loads **synthetic** JSON from `fixtures/` via `web/src/data/source.ts` (swap point for SQLite after Gate 1).

### Run locally

```bash
cd web
npm install
npm run dev
# → http://127.0.0.1:5173
```

Production build (no deploy from this ticket):

```bash
cd web && npm run build && npm run preview
```

### Fixtures

- Location: `fixtures/` (`page-bundle.json`, `weeks/`, `songs-index.json`)
- Every payload has `"_synthetic": true` and a `_label` warning
- Regenerate: `python3 scripts/generate_synthetic_fixtures.py`
- Design mock: `design/what-israel-really-hears-mock.png`
- Blend formula + worked example: `notes/RANK_BLEND.md`

Footer and UI banner state clearly that data is הדמיה / SYNTHETIC until Gate 1 swap.

## Repo layout

```text
src/israel_music_charts/   # Phase 1 sync package
web/                       # Phase 2 Vite/React page (fixtures)
fixtures/                  # SYNTHETIC chart JSON — not production
design/                    # visual mock
notes/                     # verification + RANK_BLEND.md
data/charts.sqlite         # real synced DB (Gate 1)
archives/                  # raw HTTP bodies (gitignored)
.github/workflows/         # nightly cron
```

## License / reuse

Personal portfolio code. Do not treat archived chart payloads as redistributable datasets.
