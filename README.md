# 🔴 Pulse

**the real weekly chart**

[![Pulse](web/public/og.png)](https://pulse-music-charts.vercel.app/)

**[Live → pulse-music-charts.vercel.app](https://pulse-music-charts.vercel.app/)**

Nightly archive of what people actually listen to — blended into one Top-50 story from **Apple Music × Shazam × Spotify**.

---

## What it is

Pulse merges three public charts into a single weekly ranking, with movement, peaks, weeks-on-chart, and source overlap. Live from nightly sync: **IL**, **US**, **GB** (Apple Music + Shazam + Spotify/kworb). Other picker territories show an empty state until sync covers them.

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

Repo: [github.com/netanelavr/pulse](https://github.com/netanelavr/pulse)

## Discoverability

Site ships `robots.txt` + `sitemap.xml` and indexable meta/OG. Manual: verify the property in [Google Search Console](https://search.google.com/search-console) and submit `https://pulse-music-charts.vercel.app/sitemap.xml`.

## License

MIT
