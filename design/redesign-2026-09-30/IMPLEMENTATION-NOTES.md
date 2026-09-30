# UI-skills Top 8 — implementation notes

**Date:** 2026-09-30 (Asia/Jerusalem)  
**Base:** `main` @ redesign editorial (`97d98cd` parent)  
**Scope:** craft-only; no data/schema/scraping/analytics/audio; FixturesBanner + `DATA_MODE` untouched; no Vercel rename; no push.

Source plan: `UI-SKILLS-AUDIT.md` Top 8.

## Landed

| # | Item | What changed |
|---|------|----------------|
| 1 | Focus-visible hygiene | Shared focus ring uses `:focus-visible` for search; climb hits get `:focus-visible` fill + accent outline (no bare `:focus` / fill-only). |
| 2 | Typography wrap + tabular | `text-wrap: balance` on editorial titles; `text-pretty` on empty/insight body; search input `16px` on small viewports (desktop stays ~0.95rem). Tabular nums already on body/`.mono`. |
| 3 | Dark `color-scheme` + theme suppress | `color-scheme: light/dark` on `html` / `[data-theme=dark]`. Theme toggle adds `theme-switching` → effect applies tokens → double-rAF removes class (no smear). |
| 4 | Empty states + one CTA | Country empty → “View Israel chart” / ״למצעד ישראל״ when not already IL. Song missing → primary back CTA. Search empty → echoes query + Clear search (status region, not listbox option). EN/HE strings in `i18n.tsx`. |
| 5 | Movement accessible names | Visually-hidden “Up N / Down N / No change”; glyphs `aria-hidden` (not color/icon alone). |
| 6 | Sticky Top 50 header | `.chart-head` `position: sticky; top: 0`; `.chart-row` `scroll-margin-top: 48px`; removed `overflow: hidden` on `.chart-table` so sticky can pin to page scroll. |
| 7 | Dominant strip peek | End padding + `::`-free peek spacer (24px) + trailing fade mask (LTR/RTL). |
| 8 | Motion restraint | Story panel opacity fade ~160ms (keyed remount); `:active` scale 0.96 on pills/tabs/controls only. **No** sparkline/climb draw-on. Reduced-motion global kill unchanged. |

## Files touched

- `web/src/styles.css`
- `web/src/i18n.tsx`
- `web/src/App.tsx`
- `web/src/components/Search.tsx`
- `web/src/components/Movement.tsx`
- `web/src/components/DominantArtists.tsx`
- `web/src/components/WeekStories.tsx`
- `design/redesign-2026-09-30/UI-SKILLS-AUDIT.md` (tracked with this commit)
- `design/redesign-2026-09-30/IMPLEMENTATION-NOTES.md` (this file)

## Skipped / deferred (per audit)

- Skip-to-content link (deferred with #1 optional)
- Chart rows → real `<a>` / Cmd-click
- Logical props for frame corner dots
- Dark `--muted`/`--faint` contrast measurement (GATE #5)
- `content-visibility` on rows
- Sticky may be weaker while `.chart-scroll` is horizontally scrolling (overflow-x containment); vertical page-scan sticky is the target

## Verify

- `npm run build` in `web/` — must pass (tsc + vite).
