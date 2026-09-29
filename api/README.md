# api — Vercel serverless (Chart Pulse)

| Route | Purpose |
|-------|---------|
| `cron/sync.ts` | All sources (`?source=` filter) |
| `cron/sync-apple.ts` | Apple daily (Cron 01:00 UTC) |
| `cron/sync-shazam.ts` | Shazam daily (Cron 01:05 UTC) |
| `cron/sync-spotify.ts` | Spotify daily+weekly (Cron 01:10 UTC) |
| `charts/bundle.ts` | Page bundle — Postgres or fixtures |

Shared code lives in `_lib/` (not routed). Auth: `Authorization: Bearer $CRON_SECRET`.
