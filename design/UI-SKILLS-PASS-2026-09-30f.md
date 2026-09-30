# UI-skills Top 8 — pass 2026-09-30f (design-review polish)

**Date:** 2026-09-30 (Asia/Jerusalem)  
**Repo:** `pulse` @ `design/polish-stop-2026-09-30`  
**Context:** After mobile chart / HE identity / hero / shareable song URL polish. Scope: changed surfaces only.

## Top 8 checklist (scoped)

| # | Item | Result |
|---|------|--------|
| 1 | `focus-visible` | Existing accent rings kept on chart rows, source filter, story tabs, climb hits, detail back. No `outline: none`. |
| 2 | `hover: hover` | No new hover styles outside existing `@media (hover: hover)` gate. |
| 3 | Hit targets | Mobile source pills stay ≥36px in compact track; chart rows ≥56px; climb hit rects unchanged; opening CTAs 44px pills. |
| 4 | Typography | Mobile titles allow 2-line clamp; climb compact SVG labels **11px**; search/detail weeks pluralized (`1 week` / `1 שבוע`). |
| 5 | RTL / bidi | Title+artist+chips use `heLangOnly` + LTR isolate (hero-body, detail-identity, chart song cell, search, stories). Numbers in `<bdi>` (movement, velocity, gap). |
| 6 | Reduced motion | No new motion; wordmark pulse still killed under `prefers-reduced-motion`. |
| 7 | Empty CTAs | Chart empty / search empty / song-not-found CTAs unchanged. |
| 8 | Layout residual | Mobile chart `28px 44px 1fr` (spark/weeks demoted); source filter single-row nowrap; opening headline full-width + one inline mark; sparser 72px grid. |

## Files touched (this pass)

- `web/src/App.tsx` (shareable `?song=` URL)
- `web/src/components/{ChartTable,ClimbTimeline,EditorialOpening,Hero,Movement,Search,SongDetail,WeekStories,DominantArtists}.tsx`
- `web/src/lib/text.ts` (`weeksOnChartTruth`)
- `web/src/i18n.tsx` (`weekInStories`, climbSummary `{weeksWord}`)
- `web/src/styles.css`
- `design/polish-stop-2026-09-30/{before,after}/`
- `design/UI-SKILLS-PASS-2026-09-30f.md` (this file)

## Verify

`npm run build` in `web/`. Screenshot pairs under `design/polish-stop-2026-09-30/`.
