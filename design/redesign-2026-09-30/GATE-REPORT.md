# GATE-REPORT — Signal editorial redesign (local)

**Branch:** `redesign/signal-editorial` (based on `main` `48707cd`)  
**Date:** 2026-09-30 (Asia/Jerusalem)  
**Scope:** Visual + interaction redesign only. **No push / PR / Vercel / remote.**  
**Awaiting Netanel approval before any push or deploy.**

---

## Change summary

Full white-canvas editorial redesign of the Signal web app (`web/`):

- Design tokens rewritten: Geist + Heebo, Geist Mono for technical labels; coral accent `#E8604C`; peach `#FFF0E7` / cream `#FAF4E4` story grounds; semantic `--up` (green) / `--down` (muted red) independent of coral; 4px spacing scale; content frame ~1080px with faint page grid + circular junction dots; black pill primaries + pale secondaries; dark theme fully specified.
- Editorial opening: country-adaptive “What {country} is listening to” / Hebrew “מה {country} שומעת”; Signal brand; two original decorative SVG music marks (`aria-hidden`); early jump pills to search and Top 50.
- **Option A — The week in three stories:** manual tab selector (featured climber / newcomers & re-entries / biggest falls); no auto-carousel; metrics-only copy + quiet sparkline/list; links into detail.
- **Option B — Follow the climb:** interactive `ClimbTimeline` on featured climber + song detail (hover/focus/touch → week + position; source ranks on latest week when available; peak + current markers; honest null gaps; appearances list retained). Time axis always LTR chronological; rank #1 at top of axis.
- Prominent `FixturesBanner` on overview + detail (`DATA_MODE` / `FIXTURES_ONLY`); footer still equal-weight Apple · Shazam · kworb + synth line.
- Recomposed modules: Dominant artists as horizontal editorial strip; Top 50 as considered track list; Longest runs as quiet strip; chart interior stays compact/precise.

**Preserved:** routes (home/song), EN/HE, light/dark, country picker, search, Top 50, featured climber, dominant artists, new/re-entry/falling/longest, song detail metrics (velocity, A↔S gap, overlap, peak, weeks), footer sources, `DATA_MODE = "SYNTHETIC_FIXTURES"`, `FIXTURES_ONLY = true`. No new data, schema, scraping, invented insights, audio, or analytics.

## Chosen experience options

| Option | Status |
|--------|--------|
| **A** The week in three stories | Implemented (`WeekStories.tsx`) |
| **B** Follow the climb | Implemented (`ClimbTimeline.tsx` in Hero + SongDetail) |

## Changed / added files

### Design docs
- `design/redesign-2026-09-30/PLAN.md` (new)
- `design/redesign-2026-09-30/GATE-REPORT.md` (this file)
- `design/redesign-2026-09-30/REFERENCE-NOTES.md` + before/ref captures (from CoS; not modified for brand copy in UI)

### Web — new
- `web/src/components/ClimbTimeline.tsx`
- `web/src/components/EditorialOpening.tsx`
- `web/src/components/FixturesBanner.tsx`
- `web/src/components/MusicMarks.tsx`
- `web/src/components/WeekStories.tsx`

### Web — updated
- `web/src/App.tsx`
- `web/src/styles.css`
- `web/src/i18n.tsx`
- `web/src/components/Hero.tsx`
- `web/src/components/SongDetail.tsx`
- `web/src/components/ChartTable.tsx`
- `web/src/components/DominantArtists.tsx`
- `web/src/components/Header.tsx`
- `web/src/components/Footer.tsx`
- `web/src/components/Sections.tsx` (exports `LongestRuns`)
- `web/src/components/Movement.tsx`

**Not touched:** `vercel.json`, env, remotes, fixtures JSON, data schema, blend/metrics libs (behavior unchanged).

## Test results

| Check | Result |
|-------|--------|
| `npm run build` (`tsc --noEmit && vite build`) in `web/` | **PASS** (2026-09-30) |
| Vite output | `dist/assets/index-*.css` ~24.9 kB; `index-*.js` ~467 kB |
| DATA_MODE | Still `"SYNTHETIC_FIXTURES"` |
| FIXTURES_ONLY | Still `true` |
| Pixel after-shots | **Captured** — `after-local-desktop-*.png` (overview, dark, stories, chart, detail) |
| Local preview | Serving at `http://127.0.0.1:4173/` (HTTP 200) after rebuild |
| Local commit | On `redesign/signal-editorial` (no upstream; not pushed) |

## Missing-data / honesty limitations

- Climb tooltip shows per-source ranks only for the **latest** week when `sourceRanks` is available on the row; historical weeks have blended rank only (fixtures do not store per-week source ranks on the history array).
- Week labels on the hero timeline are derived from current week/year walking backward (fixtures are short contiguous histories); song detail prefers `appearances` alignment.
- Insight strings remain metric-templated (existing `heroInsight`); no invented narrative beyond that.
- Territories without fixtures still show the empty-state copy; picker “Soon” unchanged.
- Rank history nulls render as gap dots — no interpolation.

## Remaining design decisions (for Netanel)

1. Whether longest-runs strip should also fold into the three-story tabs (currently separate so A stays climber / newcomers / falls).
2. Opening headline Hebrew gender/form for non-Israel countries (“שומעת” vs neutral phrasing).
3. Climb timeline density on mobile (hit targets vs label clutter).
4. Whether peach story ground should also wrap WeekStories panel (currently Hero + detail climb only).
5. Dark-theme junction/grid contrast fine-tuning after after-shots.
6. Vercel rename/URL still skipped per Netanel — redesign only until approval.

## Explicit hold

**Do not push, open a PR, merge, or deploy until Netanel approves.** Local commits on `redesign/signal-editorial` only.
