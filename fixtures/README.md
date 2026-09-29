# SYNTHETIC FIXTURES — NOT REAL CHART DATA

> **GATE: FIXTURES_ONLY.** Phase 2 UI only. Never ship after Gate 1 SQLite swap.

Every JSON has `"_synthetic": true`. Lives under `fixtures/` (not `data/`).

| Path | Role |
|------|------|
| `manifest.json` | Week list + blend metadata |
| `page-bundle.json` | What the page loads |
| `songs-index.json` | Search history |
| `weeks/YYYY-Www.json` | Per-week top-50 |

```bash
python3 scripts/generate_synthetic_fixtures.py
```

After Gate 1: swap `web/src/data/source.ts` to SQLite. Do not rename fixtures into `data/`.
