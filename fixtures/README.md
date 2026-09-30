# SYNTHETIC FIXTURES — NOT REAL CHART DATA

> **GATE: FIXTURES_ONLY.** Phase 2 UI only. Never ship after Gate 1 SQLite swap.

Every JSON has `"_synthetic": true`. Lives under `fixtures/` (not `data/`).

Sources in schema: **apple**, **shazam**, **kworb** (equal-weight blend).

## Layout

| Path | Role |
|------|------|
| `countries/{CODE}/page-bundle.json` | Per-territory page payload |
| `countries/{CODE}/weeks/*.json` | Per-week top-50 |
| `page-bundle.json` | Convenience copy of IL (default) |

Fixture territories shipped for demo switching: **IL**, **US**, **GB**.
Other picker countries are schema-ready; UI shows an empty state until sync fills them.

```bash
python3 scripts/generate_synthetic_fixtures.py
```

After Gate 1: swap `web/src/data/source.ts` to SQLite keyed by country. Do not rename fixtures into `data/`.
