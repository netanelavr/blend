# Signal editorial redesign — plan (2026-09-30)

Local-only on `redesign/signal-editorial`. No push / PR / deploy.

## Audit (current)

| Area | State |
|------|--------|
| App | Home: Header → Hero → Search → DominantArtists → ChartTable → Sections → Footer. Song: SongDetail. Country resets view. |
| Tokens | Prior soft-neutral SaaS tokens; accent `#eb5757` / `#e8604c`; max ~430→960px; card shadows; Geist+Heebo+Geist Mono already loaded. |
| Hero | Climber card with rank, move, source badges, tiny sparkline, insight template (metrics only). |
| ChartTable | Dense grid; sparklines; velocity/gap metrics desktop-only. |
| SongDetail | Stats + non-interactive Sparkline + appearances list. |
| Sections | Three side cards: newcomers / falling / longest. |
| i18n | EN/HE; theme; country. No editorial opening strings yet. |
| Data | `DATA_MODE = SYNTHETIC_FIXTURES`, `FIXTURES_ONLY`; banners only in Footer synth line — **need prominence on overview + detail**. |
| Gaps | No framed ~1080 canvas; no story selector (A); no exploratory climb timeline (B); no editorial opening; coral/peach/cream story grounds unused; semantic up/down tied to accent; sparklines not interactive. |

## Principles (editorial calendar reference)

White-canvas editorial product: generous space, large tightly-set sans headlines, small mono labels, ~1080px framed composition with faint grid + tiny circular junctions, black pill primaries, pale secondaries, coral `#E8604C`, peach `#FFF0E7` / cream `#FAF4E4` story grounds. Spacious storytelling outside; compact precise chart inside. Not SaaS marketing, neon dashboard, glassmorphism, or endless cards.

## Experience options (both)

**A — The week in three stories.** Manual segmented control: featured climber / newcomers+re-entries / biggest falls. Pair existing metrics + quiet trajectory or list. No auto-carousel. Links into chart/detail. No invented narrative.

**B — Follow the climb.** Interactive rank timeline on featured climber + song detail: hover/focus/touch shows week + position + source ranks when present; mark peak + current; honest null gaps; keep appearances list. Rank axis: #1 at top. Time axis LTR chronological (no flip on RTL).

## Implementation outline

1. **Tokens** — rewrite `:root` / dark theme: coral accent, semantic `--up` / `--down`, peach/cream grounds, 4px spacing scale (`--s1`…), `--content: 1080px`, black pills, pale chips, motion with `prefers-reduced-motion`.
2. **Frame** — `.app` inside faint grid + four corner junction dots.
3. **FixturesBanner** — prominent overview + detail when `FIXTURES_ONLY`.
4. **EditorialOpening** — country-adaptive “What {country} is listening to” / HE natural equivalent; Signal wordmark; 1–2 original SVG music marks (`aria-hidden`); week meta; jump links to search / Top 50.
5. **Hero** — peach/cream story ground; substantial ClimbTimeline (B); keep insight from metrics.
6. **WeekStories (A)** — replace/recompose Sections as connected module with manual story tabs.
7. **ClimbTimeline (B)** — new SVG component; reuse in Hero + SongDetail; sparkline stays for compact chart rows.
8. **DominantArtists** — editorial horizontal strip.
9. **ChartTable** — considered track list; mono ranks; ≥44px rows.
10. **i18n** — opening, stories, timeline, fixtures banner, jump labels.
11. Preserve routes, EN/HE, light/dark, country picker, search, Top 50, all metrics, footer equal-weight sources. No new data/schema.

## Out of scope

Push, PR, Vercel, env, remotes, audio, analytics inventions, scraping, live data.
