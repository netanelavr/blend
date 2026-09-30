# chart-pulse (Pulse)

Every night, a territory’s musical taste disappears from the live charts.

Apple Music shows you right now. Shazam shows you this week’s tags. kworb mirrors streaming rank tables. Nobody keeps yesterday. **Pulse** does: a nightly archiver that captures what people are actually listening to — and a one-page site that turns the archive into a story.

## What it does

- **Blended Top-50** — one chart that merges **Apple Music × Shazam × kworb** into a single ranking. Not three tabs. One story.
- **Country picker** — major markets (IL default, US, GB, DE, FR, and more). Selection persists in localStorage. Schema is multi-territory ready.
- **Movement & metrics** — week-over-week ↑↓, weeks on chart, peak, new / re-entry badges, source overlap (A∩S∩K), rise velocity, Apple Music↔Shazam gap, dominant artists.
- **Song pages** — rank history, peak, weeks on chart, and the same metrics when the song is on the current week.
- **An archive nobody else has** — nightly raw + normalized snapshots. History starts accumulating from day one.

## Data sources

| Source | Role | Auth |
|---|---|---|
| Apple Music | Official public RSS / most-played per territory | None |
| Shazam | Public chart export / territory tables | None |
| kworb | Streaming rank tables per territory | None |

Free, public routes only. One polite fetch per source per territory per day. **IL** loads from the live SQLite export; **US/GB** still use synthetic fixtures.

## Architecture

- **Vercel** hosts the Vite React page (`web/`) as a static build.
- **IL is live** — nightly sync writes `data/charts.sqlite`, then `export-page` ships `web/src/data/live/IL.json` (`_synthetic: false`) which `web/src/data/source.ts` imports.
- **US / GB** still use synthetic fixtures under `fixtures/countries/{CODE}/` until real sync covers them.
- Other picker countries show an empty state.

## Running the page

```bash
cd web && npm install && npm run dev
```

Regenerate live IL JSON from SQLite (after sync):

```bash
export PYTHONPATH=src
python3 -m israel_music_charts export-page --country IL
# or: ./scripts/run_sync.sh   # sync + export
```

Regenerate synthetic fixtures (US/GB demo only):

```bash
python3 scripts/generate_synthetic_fixtures.py
```

## Roadmap

- Live multi-country sync beyond IL
- Weekly and yearly retrospectives from the archive
- Artist-level views

## License

MIT
