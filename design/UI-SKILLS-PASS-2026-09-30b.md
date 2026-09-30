# UI-skills Top 8 — pass 2026-09-30b (Pulse)

**Date:** 2026-09-30 (Asia/Jerusalem)  
**Repo:** `chart-pulse` @ `main`  
**Context:** Re-run after multi-source trust UX (`69aa3d8`) + wordmark pulse (`8b1a427`). Prior Top 8 landed in `f9ea4fc` (then Signal).

## Already done (kept — no rework)

From `f9ea4fc` / `IMPLEMENTATION-NOTES.md`:

1. Focus-visible rings (search, climb, chart rows, pills…)
2. `text-wrap: balance` / `pretty`, mobile search ≥16px, tabular-nums
3. `color-scheme` + theme-toggle `theme-switching` smear suppress
4. Empty CTAs (country → Israel, song missing → back, search echo + clear)
5. Movement SR names (Up/Down/No change)
6. Sticky `.chart-head` + row `scroll-margin-top`
7. Dominant strip peek spacer + fade
8. Story panel opacity fade; pill `:active` scale; **no** spark/climb draw-on  
Wordmark pulse already respects `prefers-reduced-motion`.

## Changed this pass (trust surfaces + residual)

| Area | Change |
|------|--------|
| **Skip link** | First focusable `Skip to content` / `דלג לתוכן` → `#main-content` landmark |
| **hover:hover** | All interactive `:hover` styles gated in `@media (hover: hover)` (no sticky tap) |
| **Source filter** | 44px hit area, `touch-action: manipulation`, press scale, hover only when not selected |
| **HowCalculated** | 44px summary hit, hover bg (fine pointer), `text-pretty` body/formula, RTL caret, overflow-wrap |
| **Source badges** | EN/HE aria/title strings; off chips get inset ring (not color alone); rank `tabular-nums` |
| **Empty source view** | CTA back to Combined when filter yields 0 rows (`harden` / `better-writing`) |
| **chart-view-note** | `text-pretty` |

Apple Music naming unchanged (full label everywhere; chip glyph stays `A` with full name in accessible label).

## Explicitly not done / skipped

- Chart rows → real `<a>` / Cmd-click
- Dark `--muted`/`--faint` contrast remeasure (GATE #5)
- `content-visibility` on rows
- New chart/spark/climb motion (rejected per find-animation-opportunities)
- Invented per-source WoW history (honesty note already in UI)
- FixturesBanner / DATA_MODE changes

## Files

- `web/src/styles.css`
- `web/src/App.tsx`
- `web/src/components/ChartTable.tsx`
- `web/src/components/SourceBadges.tsx`
- `web/src/i18n.tsx`
- `design/UI-SKILLS-PASS-2026-09-30b.md` (this file)
- `design/redesign-2026-09-30/UI-SKILLS-AUDIT.md` (status note)

## Verify

`npm run build` in `web/`.
