# UI-skills Top 8 — pass 2026-09-30c (Pulse trust bar)

**Date:** 2026-09-30 (Asia/Jerusalem)  
**Repo:** `chart-pulse` @ `main`  
**Context:** Re-run after trust-bar alignment (`fdc8336` — CHART VIEW label above; SourceFilter track + HowCalculated on one row; pill radius on how-calculated). Scope: trust bar / HowCalculated / SourceFilter only.

## Top 8 checklist (scoped)

| # | Item | Result |
|---|------|--------|
| 1 | `focus-visible` | Kept rings on filter btns + summary; open-state radius matches card top corners |
| 2 | `hover: hover` | Unchanged — hover styles already gated |
| 3 | Hit targets | Track/summary closed height matched at **52px**; btns ≥44×44; tap-highlight cleared |
| 4 | Typography | `text-pretty` / `overflow-wrap` on body; `tabular-nums` on formula |
| 5 | RTL caret | Kept LTR −45° / RTL 135° closed → 45° open; `transform-origin: center` |
| 6 | Reduced motion | Global kill unchanged; press scale + caret jump instant under reduce |
| 7 | Empty CTAs | Already present (single-source empty → Combined) — no change |
| 8 | Layout residual | Open `align-self: flex-start` (tops stay with track); mobile full-width stack; nested open radii |

## Files

- `web/src/styles.css`
- `design/UI-SKILLS-PASS-2026-09-30c.md` (this file)

## Verify

`npm run build` in `web/`.
