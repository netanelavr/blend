# UI-skills Top 8 — pass 2026-09-30g (fix round 2)

**Date:** 2026-09-30 (Asia/Jerusalem)  
**Repo:** `pulse` @ `fix/charts-round-2-2026-09-30`  
**Context:** After graph labels / weeks truth / HE move / song-URL dedupe / hero leftovers. Scope: changed surfaces only.

## Top 8 checklist (scoped)

| # | Item | Result |
|---|------|--------|
| 1 | `focus-visible` | Existing accent rings kept (climb hits, back, chart, filters). No new `outline: none`. |
| 2 | `hover: hover` | No new hover styles; none outside `@media (hover: hover)`. |
| 3 | Hit targets | Climb hit rects unchanged; back / open / pills ≥44px; source chips unchanged. |
| 4 | Typography | Climb compact labels stay 11px; endpoint labels fully in-view via pad + edge anchors; weeks copy uses singular/plural via `weeksOnChartTruth`. |
| 5 | RTL / bidi | Movement sentence uses explicit `dir` + `<bdi>` on every numeric token; HE reads movement → velocity → peak → weeks as one inline sentence. Title/artist identity still LTR-isolated. |
| 6 | Reduced motion | No new motion. |
| 7 | Empty CTAs | Song-not-found / chart empty / climber-missing CTAs unchanged. |
| 8 | Layout residual | Opening mark inline with headline (no orphan line); light shell matches dark sparse framing (no full-page graph-paper); song URLs render detail only (no duplicated climber card). |

## Files touched

- `web/src/lib/text.ts` (`climbTrajectory`, `weekKey`)
- `web/src/components/{ClimbTimeline,Hero,SongDetail,EditorialOpening}.tsx`
- `web/src/App.tsx` (song URL → detail only)
- `web/src/styles.css`
- `design/fix-round-2026-09-30/{before,after}/`
- `design/UI-SKILLS-PASS-2026-09-30g.md` (this file)

## Verify

`npm run build` in `web/`. Vite preview screenshots under `design/fix-round-2026-09-30/`. **No push / deploy / merge.**
