# Vercel infra (Addendum 2)

Primary runtime for Chart Pulse sync + page.

## Netanel checklist

1. Import / link GitHub repo `netanelavr/chart-pulse` in Vercel (Preview OK; **do not** promote this PR to Production until Gate 1).
2. **Storage → Postgres** — create DB → add `DATABASE_URL` / `POSTGRES_URL` to Preview (+ Production when ready).
3. **Storage → Blob** — create store → add `BLOB_READ_WRITE_TOKEN`.
4. Set `CRON_SECRET` (`openssl rand -hex 32`).
5. Keep `FIXTURES_ONLY=1` on Preview until consecutive nightly Postgres rows exist (Gate 1).
6. After first Preview deploy, manually hit (with Bearer secret):
   - `GET /api/cron/sync-apple`
   - `GET /api/cron/sync-shazam`
   - `GET /api/cron/sync-spotify`
7. Confirm Blob paths `archives/.../latest.*` and rows in `sync_runs`.
8. Disable or pause GitHub Actions nightly schedule once Cron is green.

## Local without Vercel

Page: `cd web && npm run dev` (fixtures).  
Python sync: still works against SQLite for backup/debug.
