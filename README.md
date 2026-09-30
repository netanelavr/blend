# chart-pulse (Signal)

Every night, a territory’s musical taste disappears from the live charts.

Apple Music shows you right now. Shazam shows you this week’s tags. kworb mirrors streaming rank tables. Nobody keeps yesterday. **Signal** does: a nightly archiver that captures what people are actually listening to — and a one-page site that turns the archive into a story.

## What it does

- **Blended Top-50** — one chart that merges **Apple Music × Shazam × kworb** into a single ranking. Not three tabs. One story.
- **Country picker** — major markets (IL default, US, GB, DE, FR, and more). Selection persists in localStorage. Schema is multi-territory ready.
- **Movement & metrics** — week-over-week ↑↓, weeks on chart, peak, new / re-entry badges, source overlap (A∩S∩K), rise velocity, Apple↔Shazam gap, dominant artists.
- **Song pages** — rank history, peak, weeks on chart, and the same metrics when the song is on the current week.
- **An archive nobody else has** — nightly raw + normalized snapshots. History starts accumulating from day one.

## Data sources

| Source | Role | Auth |
|---|---|---|
| Apple Music | Official public RSS / most-played per territory | None |
| Shazam | Public chart export / territory tables | None |
| kworb | Streaming rank tables per territory | None |

Free, public routes only. One polite fetch per source per territory per day. Under **FIXTURES_ONLY**, the page loads synthetic multi-country fixtures (`fixtures/countries/{IL,US,GB}`) — no live network.

## Architecture

- **Vercel** hosts the Vite React page (`web/`).
- **Fixtures gate** — `web/src/data/source.ts` imports synthetic bundles while FIXTURES_ONLY is on.
- After Gate 1: swap the loader to SQLite / Postgres keyed by territory code; sync via `scripts/sync_territory_stub.py` (scaffold) → real fetchers.

## Running the page

```bash
cd web && npm install && npm run dev
```

Regenerate fixtures:

```bash
python3 scripts/generate_synthetic_fixtures.py
```

## Roadmap

- Live multi-country sync past FIXTURES_ONLY
- Weekly and yearly retrospectives from the archive
- Artist-level views

## License

MIT
