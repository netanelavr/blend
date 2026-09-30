# UI-skills Top 8 — pass 2026-09-30 round3 (climber only)

**Date:** 2026-09-30 (Asia/Jerusalem)  
**Repo:** `chart-pulse` @ `fix/pulse-round3-2026-09-30`  
**Scope:** Featured climber/debut card only. Page background grid untouched.

## Top 8 checklist (scoped to climber)

| # | Item | Result |
|---|------|--------|
| 1 | `focus-visible` | Hero open link keeps existing focus ring. No new `outline: none`. |
| 2 | `hover: hover` | No new hover styles. |
| 3 | Hit targets | Open link / pills unchanged (≥44px). |
| 4 | Typography | Compact title clamp ~1.15–1.45rem; move line 0.88rem; rank ~1.85–2.4rem. |
| 5 | RTL / bidi | Move sentence still explicit `dir` + `<bdi>` on numerics; identity LTR-isolated. |
| 6 | Reduced motion | No new motion. |
| 7 | Empty CTAs | Card hidden when neither climb nor debut; climber-missing empty unchanged when featured exists. |
| 8 | Layout residual | Accent stripe + debuters; climb timeline only when weeks > 1; debut skips timeline. `.app-shell` graph-paper left alone. |

## Verify

`npm run build` in `web/`. Shots: `design/round3-2026-09-30/shots/`. **No push.**
