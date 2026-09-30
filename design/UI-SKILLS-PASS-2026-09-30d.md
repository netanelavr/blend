# UI-skills Top 8 — pass 2026-09-30d (SourceBadges icons)

**Date:** 2026-09-30 (Asia/Jerusalem)  
**Repo:** `chart-pulse` @ `main`  
**Context:** Letter chips (A/S/Sp) → SVG brand marks; Metrics column Velocity + A↔S removed from Top 50 (keep Move / Peak / source icons; A↔S + Velocity remain on SongDetail).

## Top 8 checklist (scoped to source chips)

| # | Item | Result |
|---|------|--------|
| 1 | `focus-visible` | Chips stay non-interactive spans (row/button owns focus). No outline:none added. **Skip-to-content link removed** per product ask (no `#main-content` skip target). |
| 2 | `hover: hover` | Chip hover color/opacity gated under `@media (hover: hover)` only. |
| 3 | Hit targets | Full Hero/Detail chips: visual ≥28×28 + `::before` 44×44 expand (logical inset). Compact chart chips denser — whole chart row remains ≥44px hit. `touch-action: manipulation`; tap-highlight cleared. |
| 4 | Contrast | On = accent fill on soft ground; off = muted outline ring + lowered opacity (not color alone). Rank keeps `tabular-nums`. |
| 5 | RTL | Badge group `direction: ltr` + `unicode-bidi: isolate` so brand marks never mirror; hit expand uses logical `inset-inline-start` / `inset-block-start`. |
| 6 | Reduced motion | Chip color/bg/opacity transitions named; killed under `prefers-reduced-motion` (local + global). |
| 7 | Empty CTAs | Unchanged (single-source empty → Combined). |
| 8 | Layout residual | Metrics column removed from chart grid (desktop cols drop 96px metrics track); Peak + icons stay in `song-meta-row`. |

## Icon look (what shipped)

- **Apple Music** — filled eighth-note silhouette (stem + two noteheads).
- **Shazam** — interlocking telemeter / S-form geometric mark.
- **Spotify** — circle with three curved soundwave arcs.

Aria/title keep full names (`Apple Music`, `Shazam`, `Spotify`) via existing i18n label strings. No trademark wordmark text in the glyphs.

## Files

- `web/src/components/SourceIcons.tsx` (new)
- `web/src/components/SourceBadges.tsx`
- `web/src/components/ChartTable.tsx`
- `web/src/lib/sources.ts` (drop unused `SOURCE_SHORT`)
- `web/src/App.tsx` (remove skip link)
- `web/src/i18n.tsx` (drop `skipToContent`)
- `web/src/styles.css`
- `design/UI-SKILLS-PASS-2026-09-30d.md` (this file)

## Verify

`npm run build` in `web/`.
