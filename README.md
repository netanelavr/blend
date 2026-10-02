# 🔴 Blend

**the real weekly chart**

[![Blend](web/public/og.png)](https://blend-music-charts.vercel.app/)

**[Live → blend-music-charts.vercel.app](https://blend-music-charts.vercel.app/)**

Nightly archive of what people actually listen to — blended into one Top-50 story from **Apple Music × Shazam × Spotify**.

---

## What it is

Blend merges three public charts into a single weekly ranking, with movement, peaks, weeks-on-chart, and source overlap. Live from nightly sync for **57 territories** that pass Apple + Shazam + Spotify/kworb verification (see `LIVE_COUNTRIES`). Dual cron (01:00 + 03:15 UTC) because GitHub schedule is best-effort; catch-up is idempotent.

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

Repo: [github.com/netanelavr/blend](https://github.com/netanelavr/blend)

## Discoverability

Site ships `robots.txt` + `sitemap.xml` and indexable meta/OG. Manual: verify the property in [Google Search Console](https://search.google.com/search-console) and submit `https://blend-music-charts.vercel.app/sitemap.xml`.

## License

MIT
