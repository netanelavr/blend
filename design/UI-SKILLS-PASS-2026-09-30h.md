# UI-skills Top 8 — pass 2026-09-30h (climber compact)

**Date:** 2026-09-30 (Asia/Jerusalem)  
**Repo:** `pulse` @ `fix/climber-compact-2026-09-30`  
**Context:** Compact weekly climber hero after single-point chart dominated the page; restore light+dark shell graph-paper; de-dupe metrics vs narrative.

## Top 8 checklist (scoped)

| # | Item | Result |
|---|------|--------|
| 1 | `focus-visible` | Climb hit rects (multi-point SVG) still use existing accent rings; strip has no new interactive without focus. No new `outline: none`. |
| 2 | `hover: hover` | No new hover styles. |
| 3 | Hit targets | Hero open link / source chips unchanged (≥44px). Sparse strip is informational (aria on container); multi-point climb hits unchanged. |
| 4 | Typography | Sparse strip labels mono ≥0.78rem; compact climb axis still ≥11px on mobile when SVG used (≤2 points). |
| 5 | RTL / bidi | Metrics row + identity unchanged (LTR isolate + HE `dir` on move). Strip uses `dir=ltr` like the climb canvas. |
| 6 | Reduced motion | No new motion. |
| 7 | Empty CTAs | Unchanged. |
| 8 | Layout residual | Single-week climber uses short HTML strip (no tall #1–#50 grid). Hero padding tightened. Narrative insight additive-only (no restating ▲ places / #rank). Light + dark `.app-shell` cube/graph-paper restored (dark via ink 10% hairlines). |

## Verify

`npm run build` in `web/`. Screenshots: `design/climber-compact-2026-09-30/{before,after}/`. **No push / deploy / merge.**
