# Chart Pulse

**מה ישראל שומע באמת** — personal, non-commercial portfolio project that accumulates Israel music chart history (Apple · Shazam · Spotify/kworb).

> **Infra:** Vercel is primary (Cron + Postgres + Blob).  
> Phase 1 Python/SQLite + GitHub Actions remain as a **deprecated optional** local/backup path until Gate 1 proves consecutive nights.  
> Phase 2 page runs on **synthetic fixtures** until Gate 1 / `DATABASE_URL` swap.

## Sources

| Source | How we fetch | Chart types |
|--------|----------------|-------------|
| **Apple Music** | Official Apple Marketing Tools RSS (Israel most-played songs JSON); falls back to iTunes `topsongs` RSS | Daily (top 100) |
| **Shazam** | Official CSV when reachable; **automatic fallback** to [kworb Shazam IL](https://kworb.net/charts/shazam/il.html) | Daily (top ~200) |
| **Spotify** | **kworb only** — [daily](https://kworb.net/spotify/country/il_daily.html) + [weekly](https://kworb.net/spotify/country/il_weekly.html) | Daily + weekly (top 200) |

Spotify Developer API is **not used** (permanent 403 abandonment).

## Stack (Vercel-first)

| Piece | Role |
|-------|------|
| `web/` | Vite + React SPA (Hebrew wordmark) → `web/dist` static output |
| `api/cron/*` | Nightly sync serverless routes (split per source for Hobby limits) |
| `api/charts/bundle` | Page data: Postgres when `DATABASE_URL` set, else fixtures |
| `sql/schema.postgres.sql` | Normalized schema matching Phase 1 SQLite |
| Vercel Blob | Raw snapshots at `archives/<source>/<daily\|weekly>/<YYYY-MM-DD>/latest.*` |
| Vercel Cron | `01:00` / `01:05` / `01:10` UTC → apple / shazam / spotify |

Idempotent upsert key: `(source, chart_type, chart_date)` for runs; songs keyed by normalized `match_key` (title+artist).

## Env checklist (create in Vercel dashboard)

Do this in **Vercel → Project → Storage / Settings → Environment Variables** (no production deploy required from this PR — Preview is OK).

1. **Postgres** — Storage → Create Database (Postgres / Neon)  
   - Copy `DATABASE_URL` (and/or `POSTGRES_URL`, `POSTGRES_URL_NON_POOLING`) into the project env.  
   - Schema auto-applies on first cron/sync via `api/_lib/db.ts` (see also `sql/schema.postgres.sql`).

2. **Blob** — Storage → Create Blob store  
   - Copy `BLOB_READ_WRITE_TOKEN` into the project env.

3. **Cron secret** — generate and set:
   ```bash
   openssl rand -hex 32
   ```
   - Env var name: `CRON_SECRET`  
   - Vercel Cron sends `Authorization: Bearer <CRON_SECRET>` automatically when set.

4. **Fixtures gate (until Gate 1)** — optional:
   - `FIXTURES_ONLY=1` — API always returns synthetic fixtures  
   - `VITE_FIXTURES_ONLY=1` — client never calls the API for data

| Variable | Required for live sync | Notes |
|----------|------------------------|-------|
| `DATABASE_URL` / `POSTGRES_URL` | yes | Vercel Postgres |
| `BLOB_READ_WRITE_TOKEN` | yes (raw archive) | Sync still writes rows without Blob; snapshots skipped with a warning |
| `CRON_SECRET` | yes (production cron) | Protects `/api/cron/*` |
| `FIXTURES_ONLY` | no | Keep `1` on Preview until Gate 1 |
| `IMC_*` | no | Legacy Python CLI only |

## Cron routes

| Path | Schedule (UTC) | Sources |
|------|----------------|---------|
| `/api/cron/sync-apple` | `0 1 * * *` | Apple daily |
| `/api/cron/sync-shazam` | `5 1 * * *` | Shazam daily |
| `/api/cron/sync-spotify` | `10 1 * * *` | Spotify daily + weekly |
| `/api/cron/sync` | (manual) | All sources; `?source=apple\|shazam\|spotify` |

One successful fetch per `source × chart_type × Israel calendar day`. Pass `?force=1` to re-fetch.

## Page

```bash
cd web && npm install && npm run dev
# → http://127.0.0.1:5173
```

Data: `web/src/data/source.ts` → fixtures by default; hydrates from `/api/charts/bundle` when available.

## Legacy Python CLI (optional)

```bash
python3 -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
PYTHONPATH=src python -m israel_music_charts sync -v
PYTHONPATH=src python -m israel_music_charts status
```

SQLite path: `data/charts.sqlite`. Raw files under `archives/` locally (Blob on Vercel).

## GitHub Actions — deprecated as primary

Workflow: `.github/workflows/nightly-sync.yml`

- **Deprecated as the primary sync.** Prefer Vercel Cron after Postgres + Blob + `CRON_SECRET` are configured.
- Kept as an **optional backup** / Gate 1 consecutive-night proof on `main` (commits `data/charts.sqlite`).
- Disable the schedule in the Actions UI once Vercel Cron is healthy, or leave it for redundancy.

## Schema

Postgres (and SQLite mirror):

- `sync_runs` — idempotent `(source, chart_type, chart_date)`
- `songs` — `match_key` UNIQUE (normalized title+artist)
- `chart_entries` — ranked rows linked to `songs`

## Repo

GitHub: [netanelavr/chart-pulse](https://github.com/netanelavr/chart-pulse)  
Personal / non-commercial — chart data belongs to the respective platforms.
