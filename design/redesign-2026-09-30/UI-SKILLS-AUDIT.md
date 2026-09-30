# UI-SKILLS-AUDIT — Signal editorial redesign

**Source:** [ui-skills.com](https://www.ui-skills.com/) (homepage, `/skills`, collections, individual skill pages)  
**Date:** 2026-09-30 (Asia/Jerusalem)  
**Branch context:** `redesign/signal-editorial` (see `GATE-REPORT.md`)  
**Constraints honored:** no new data/analytics/audio; no Vercel URL rename; keep fixtures banner honesty; local craft upgrades only.

---

## Method

1. Fetched homepage, `/skills` catalog (~331 skills), collections (`design-system-guidelines`, `dashboard-ui`, `empty-state-design`), and deep-read the craft skills most relevant to an editorial chart product.
2. Cross-checked `GATE-REPORT.md`, `web/src/styles.css`, and key components (`ChartTable`, `ClimbTimeline`, `Movement`, `Header`, `App`, `i18n`, `DominantArtists`, empty states).
3. Ranked upgrades by leverage for Signal’s editorial chart surface — not by how “cool” the skill is.

---

## Skill catalog (high-signal for Signal)

Relevance = how directly the skill improves Signal *as an editorial EN/HE chart product* without inventing features.

### Tier A — apply now

| Skill | Summary | URL | Rel. | Actionable for Signal |
|-------|---------|-----|------|------------------------|
| **web-design-guidelines** (vercel-labs / antfu) | Audit UI against Vercel Web Interface Guidelines (a11y, focus, motion, type, i18n, anti-patterns). | https://www.ui-skills.com/skills/vercel-labs/web-design-guidelines · rules: https://raw.githubusercontent.com/vercel-labs/web-interface-guidelines/main/command.md | **High** | • Add `color-scheme` on `html` for dark theme (native scrollbars/inputs).<br>• Prefer `:focus-visible` over bare `:focus` (search + climb hits currently mix).<br>• Never leave `outline: none` without a verified replacement (`.climb-hit`, `.search-input`).<br>• Use `tabular-nums` (already on body/mono — keep on all rank/metric cells).<br>• `text-wrap: balance` on headlines; `text-pretty` on body/insight copy.<br>• Honor reduced motion (already present — keep; don’t add decorative chart draw-on). |
| **better-typography** (jakubkrehel) | Type scale, wrapping, tabular nums, measure, smart punctuation, bidi. | https://www.ui-skills.com/skills/jakubkrehel/better-typography | **High** | • `text-wrap: balance` on `.opening-headline`, `.hero-title`, `.story-song`, `.detail-title`, `.module-title`.<br>• `text-pretty` on insight/empty body copy.<br>• Keep `tabular-nums` on ranks, weeks, velocity, A↔S gap (verify chart cols).<br>• Ellipsis truncations already present — ensure `title`/expand path for long HE titles where truncated.<br>• Search input ≥16px (currently ~0.95rem — bump mobile to 16px to avoid iOS zoom). |
| **better-accessibility** (jakubkrehel) | Focus, keyboard, hit areas, color-not-alone, live regions, skip link. | https://www.ui-skills.com/skills/jakubkrehel/better-accessibility | **High** | • Add skip-to-content link as first focusable in `App.tsx`.<br>• Give Movement up/down an accessible name (number + direction), not just color + `aria-hidden` triangles.<br>• Climb hit targets: visible `:focus-visible` ring, not fill-only `:focus`.<br>• Gate hover styles with `@media (hover: hover)` so tap doesn’t stick hover on mobile.<br>• Chart sticky header must not cover focused rows (`scroll-margin-top` on rows if sticky). |
| **better-ui** (jakubkrehel) | Polish: concentric radius, interruptible motion, press scale, theme-switch smear, named transitions. | https://www.ui-skills.com/skills/jakubkrehel/better-ui | **High** | • Suppress transitions on theme toggle (disable → reflow → restore) so dark flip doesn’t smear.<br>• Optional `:active { transform: scale(0.96) }` on pills/controls only — keep ≤150ms; skip on chart rows (high frequency).<br>• Nested radii: story panel / chips — verify `inner = outer − padding`.<br>• Keep naming exact transition properties (already good — no `transition: all`). |
| **better-layout** (jakubkrehel) | Grouping by space, logical props, peek cues for overflow, safe areas. | https://www.ui-skills.com/skills/jakubkrehel/better-layout | **High** | • Dominant artists strip: peek 16–32px of next chip so scroll affordance is visible.<br>• Prefer logical props over physical `left`/`right` for frame dots / tooltip centering where RTL matters.<br>• Sticky chart head for Top 50 scan sessions; inset from safe areas if ever fixed.<br>• Keep inter-module spacing ≥2× intra-module (editorial rhythm already starting — tighten consistency). |
| **harden** (pbakaus) | Empty/error/i18n/overflow resilience. | https://www.ui-skills.com/skills/pbakaus/harden | **High** | • Empty country / song-not-found: one clear next action (pick Israel / back to chart), not text-only.<br>• Search empty: name the query + “clear search” action.<br>• Ensure `min-width: 0` + truncate on all flex song titles (mostly done).<br>• Pseudo-localize / long HE titles stress-test on chart + hero. |
| **better-writing** (jakubkrehel) | Microcopy: empty states, sentence case, verb-first, errors with fix. | https://www.ui-skills.com/skills/jakubkrehel/better-writing | **Med-High** | • Empty states: orientation + one CTA (`i18n.tsx` + `App.tsx`).<br>• Prefer sentence case for UI labels; ALL CAPS eyebrow via `text-transform` is OK if intentional editorial voice — keep consistent.<br>• Search empty: “No results for ‘…’. Clear search.” |
| **baseline-ui** (ibelick) | Fast anti-slop baseline: balance/pretty, tabular-nums, one accent, empty CTA, no glow. | https://www.ui-skills.com/skills/ibelick/baseline-ui | **High** | • Apply balance/pretty + empty CTA + one accent per view (coral already reserved for brand/story — don’t also paint ranking deltas coral).<br>• Avoid glow as primary affordance (wordmark soft ring is fine; don’t expand). |
| **find-animation-opportunities** (emilkowalski) | High-conviction motion only; reject noisy/decorative motion. | https://www.ui-skills.com/skills/emilkowalski/find-animation-opportunities | **High** | • **Do not** animate sparklines/climb path drawing on every render (functional data).<br>• OK: press feedback on rare controls; story tab panel crossfade ≤200ms opacity.<br>• Reject: stagger on every chart row load; auto-carousel (already correctly avoided). |

### Tier B — useful reference / selective

| Skill | Summary | URL | Rel. | Actionable bullets |
|-------|---------|-----|------|--------------------|
| **better-colors** (jakubkrehel) | Role tokens, contrast measurement, dark not mechanical invert. | https://www.ui-skills.com/skills/jakubkrehel/better-colors | **Med** | • Keep coral = brand/story only; `--up`/`--down` = movement (already separated — protect this).<br>• Measure muted text (`--muted`/`--faint`) on dark peach/cream grounds after after-shots (GATE open item #5).<br>• Add `color-scheme: dark` when `data-theme="dark"`. |
| **typeset** (pbakaus) | Hierarchy, measure, dark-surface compensation. | https://www.ui-skills.com/skills/pbakaus/typeset | **Med** | • Slightly more tracking/weight for body on dark if text feels thin.<br>• Cap editorial prose measure ~60–75ch on opening/hero insight. |
| **clarify** (pbakaus) | Clearer labels/microcopy. | https://www.ui-skills.com/skills/pbakaus/clarify | **Med** | • Climb hint + fixtures banner stay plain and honest; no marketing fluff. |
| **interface-design** (Dammyjay93) | Dashboard craft & consistency. | https://www.ui-skills.com/skills/Dammyjay93/interface-design | **Med** | • Treat Top 50 as primary data surface: sticky head, denser but scannable rows, consistent column alignment. |
| **mobile-native** (emilkowalski) | Touch/viewport/safe-area polish. | https://www.ui-skills.com/skills/emilkowalski/mobile-native | **Med** | • Climb timeline hit density on mobile (GATE open item #3).<br>• `touch-action: manipulation` already on climb — extend to chart rows if double-tap zoom delays. |
| **accessible-animation** (iart-ai) | Tiered reduced-motion patterns. | https://www.ui-skills.com/skills/iart-ai/accessible-animation | **Med** | • Keep global reduce block; if adding story-panel fade, provide opacity-only under reduced motion. |
| **fixing-accessibility** (ibelick) | HTML a11y audit/fix workflow. | https://www.ui-skills.com/skills/ibelick/fixing-accessibility | **Med** | • Pass after Top 8: labels, focus, contrast, keyboard on story tabs + country listbox. |
| **create-design-md** (ibelick) | Evidence-based DESIGN.md from product. | https://www.ui-skills.com/skills/ibelick/create-design-md | **Low-Med** | • Optional later: lock editorial tokens (Geist/Heebo, coral, 4px scale, story grounds) into `DESIGN.md` — not a UI ship item. |
| **swiss-design** / **minimalist-skill** / **neo-industrial-design** | Editorial grid/type personality. | various under /skills | **Low-Med** | • Signal already on editorial path — use as taste check, not restyle. |
| **ui-ux-pro-max** / **frontend-design** / **impeccable** | Broad generative/redesign skills. | various | **Low** | • Too broad for this pass; redesign already landed. Prefer surgical skills above. |
| **12-principles-of-animation** / **overdrive** / **gsap-*** | Heavy motion systems. | various | **Low** | • Wrong product density; reject for chart tables/sparklines. |
| **lieflat-charts** | Template chart galleries. | https://www.ui-skills.com/skills/larashero3-dotcom/lieflat-charts | **Low** | • Don’t swap ClimbTimeline/Sparkline for a new viz library; polish existing. |

### Collections consulted

- Design System Guidelines — https://www.ui-skills.com/collections/design-system-guidelines  
- Dashboard UI — https://www.ui-skills.com/collections/dashboard-ui  
- Empty State Design — https://www.ui-skills.com/collections/empty-state-design  
- Homepage playbook snippets: aspect-ratio, text-balance/pretty, tabular-nums, 44×44 targets  

---

## What Signal already does well (keep)

Evidence from redesign + CSS/components — aligned with ui-skills playbooks:

- **44×44 touch targets** on pills, controls, story tabs, chart rows (`better-accessibility`).
- **`tabular-nums`** on body + `.mono` (`better-typography` / dashboard playbook).
- **Named transitions** (no `transition: all`); **`prefers-reduced-motion`** global kill (`web-design-guidelines`, `better-ui`).
- **Semantic movement colors** separate from coral accent (`better-colors` “one color, one meaning”).
- **Fixtures honesty** via prominent `FixturesBanner` + footer synth line (`harden` / product constraints) — **do not soften or hide**.
- **No auto-carousel** for WeekStories — manual tabs (`find-animation-opportunities` restraint).
- **Climb timeline always LTR chronological**; decorative SVGs `aria-hidden`; many controls labeled.
- **Empty module placeholders** exist (search, dominant, newcomers, drops, longest) — need CTA upgrade, not invention of data.
- **EN/HE** via `lang`/`dir` on `documentElement` + `heLangProps` / `dir="auto"` on titles.

---

## Anti-patterns Signal currently risks

Mapped from ui-skills rules ↔ current code / GATE notes.

| Anti-pattern (site) | Signal risk | Evidence |
|---------------------|-------------|----------|
| `outline: none` without focus-visible replacement | **Active** | `.climb-hit { outline: none }` + `:focus` fill only; `.search-input { outline: none }` relies on group rule that uses `:focus` not `:focus-visible` (`styles.css` ~898, 971, 312–325). |
| Missing `color-scheme` on dark theme | **Active** | `data-theme` set in `i18n.tsx`; no `color-scheme: dark` → native controls/scrollbars can mismatch (`web-design-guidelines` Dark Mode). |
| Theme toggle smears all transitions | **Active** | Theme flips tokens while many elements have `transition: background-color/color` (`better-ui` suppress recipe). |
| Color alone for status | **Partial** | Movement uses ▲/▼/`▬` + color (good), but triangles are `aria-hidden` and flat bar has no text name — SR users may miss direction (`better-accessibility` / empty-state playbook “never color alone”). |
| Empty state = shrug, no next action | **Active** | Country empty + song-not-found are title+body only (`App.tsx` ~62–75); search empty is one line (`noSongsFound`) (`harden`, `better-writing`). |
| No peek cue on horizontal scroll | **Active** | `.dominant-strip` scrolls with snap but no “next item peeks” padding/mask (`better-layout` playbook). |
| Sticky chrome missing / focus covered | **Risk** | Chart head not sticky; long Top 50 loses column context while scanning (`dashboard-ui` / `better-layout`). If sticky added, need `scroll-margin-top` so focus isn’t hidden. |
| Chart rows as `<button>` not links | **Tradeoff** | Good keyboard activation; loses Cmd/Ctrl/middle-click open (`web-design-guidelines` Navigation — prefer `<a>`/`Link` when navigable). Medium priority. |
| Decorative motion on data | **Watch** | Temptation to animate sparkline/climb draw — **reject** per Emil gate (functional data). |
| `text-wrap` not set | **Active** | No `balance`/`pretty` on editorial headlines (`better-typography`, homepage playbook). |
| Physical positioning in RTL | **Partial** | Frame corners use physical `left`/`right`; climb tooltip `translateX(-50%)` with `inset-inline-start` mix (`better-layout`). |
| ALL CAPS labels everywhere | **Style choice** | `.section-eyebrow` uppercase + tracking — OK as editorial meta if consistent; don’t uppercase body UI (`dashboard-ui` sentence-case playbook). |
| Accent overuse | **Watch** | Coral on story ranks + climb line + wordmark — keep; don’t also color velocity/up as coral (`baseline-ui` one accent). |
| Soften fixtures messaging | **Forbidden** | Any “polish” that demotes `FixturesBanner` or footer synth honesty violates product + `harden`. |
| Virtualize large lists | **Low for now** | Top 50 is bounded; guidelines say >50 — optional later (`content-visibility` only if lag appears). |

---

## Ranked upgrade plan — Top 8 for Signal

Each item: craft-only, no new data, no URL rename, fixtures honesty preserved.

### 1. Focus-visible hygiene + climb/search rings — **S**
- **Why:** `web-design-guidelines` + `better-accessibility` — never `outline: none` without replacement; prefer `:focus-visible`.
- **Where:** `web/src/styles.css` (`.climb-hit`, `.search-input`, shared focus block ~312–325); optionally `ClimbTimeline.tsx` if focus class hooks needed.
- **Do:** Replace bare `:focus` fills with `:focus-visible` outline using `--accent`; keep mouse quiet, keyboard loud. Ensure climb hits announce + show ring.

### 2. Typography wrap + tabular consistency on editorial surfaces — **S**
- **Why:** `better-typography`, `baseline-ui`, homepage playbook (`text-balance` / `text-pretty` / `tabular-nums`).
- **Where:** `web/src/styles.css` (`.opening-headline`, `.hero-title`, `.story-song`, `.detail-title`, `.module-title`, `.empty-body`, insight paragraphs; chart metric/rank cols).
- **Do:** `text-wrap: balance` on headings; `text-pretty` on multi-line body/empty; confirm all numeric cols use mono/`tabular-nums`. Search input `font-size: 16px` on small viewports.

### 3. Dark mode `color-scheme` + theme-toggle transition suppress — **S**
- **Why:** `web-design-guidelines` (Dark Mode); `better-ui` (theme smear).
- **Where:** `web/src/styles.css` (`html` / `:root[data-theme="dark"]`); `web/src/i18n.tsx` or `Header.tsx` toggle path for one-frame transition kill.
- **Do:** `color-scheme: light` / `dark` matching theme; on toggle, briefly disable transitions, force reflow, restore. Helps GATE dark grid/junction fine-tuning without washing the whole page.

### 4. Empty states with one clear next action — **S–M**
- **Why:** `harden`, `better-writing`, Empty State Design collection playbook.
- **Where:** `web/src/App.tsx` (country empty, song not found); `web/src/components/Search.tsx`; `web/src/i18n.tsx` (EN/HE strings). Keep fixtures banner untouched / equally honest.
- **Do:** Country empty → CTA to switch to a territory with fixtures (e.g. Israel). Song missing → back to chart. Search empty → echo query + clear. No invented “insights.”

### 5. Movement / status accessible names (color ≠ only channel) — **S**
- **Why:** `better-accessibility` + collection playbook “Never use color alone for status.”
- **Where:** `web/src/components/Movement.tsx`; maybe `SourceBadges.tsx` if compact colors need text backup.
- **Do:** `aria-label` / visually-hidden text: “Up 3”, “Down 2”, “No change”, keep ▲/▼ visual. Ensure flat `▬` is not mute to SR.

### 6. Sticky Top 50 header + scroll-margin for focus — **M**
- **Why:** `better-layout` / Dashboard UI (scannable tables); `web-design-guidelines` sticky must not cover focus.
- **Where:** `web/src/styles.css` (`.chart-head`, `.chart-row`); `web/src/components/ChartTable.tsx` if wrapper/`position` structure needs a sticky context.
- **Do:** Sticky column header within chart card; `scroll-margin-top` on rows ≈ header height; preserve fixtures banner prominence above (don’t sticky-over it).

### 7. Dominant strip peek cue + horizontal overflow affordance — **S**
- **Why:** `better-layout` playbook “Preview the next item in scroll lists.”
- **Where:** `web/src/styles.css` (`.dominant-strip`, `.dominant-chip`); `DominantArtists.tsx` only if markup needs end spacer.
- **Do:** End padding / fade edge so 16–32px of next chip peeks; optional subtle gradient mask. No new artist metrics.

### 8. Motion restraint pass (story panel + press) — reject data animation — **S–M**
- **Why:** `find-animation-opportunities`, `better-ui`, `baseline-ui` (never animate unless useful; ≤200ms feedback).
- **Where:** `web/src/styles.css` (`.story-tab`, `.btn-pill`, `.story-panel`); **not** `Sparkline.tsx` / climb path drawing.
- **Do:** Optional opacity crossfade on story panel swap (~150–200ms); `:active` scale `0.96` on pills only. Explicitly **reject** sparkline draw-on, chart row stagger, climb autoplay. Keep reduced-motion kill.

---

## Deferred (good, not Top 8)

- Chart rows → real links for Cmd-click (`web-design-guidelines`) — **M**, needs routing shape check.
- Skip-to-content link — **S**, pairs with #1.
- Logical props for frame corner dots — **S**, low user impact.
- Measure `--muted`/`--faint` contrast on dark peach (GATE #5) with `better-colors` — **M**, after visual QA.
- `content-visibility` on chart rows — only if profiling shows jank.
- DESIGN.md freeze via `create-design-md` — docs, not craft pixels.

---

## Implementation guardrails (restate)

1. **Do not** invent narratives, audio, analytics, or scrapers.  
2. **Do not** rename/deploy Vercel URL or push remotes.  
3. **Keep** `FixturesBanner` + footer synth equally visible and honest.  
4. **Keep** coral ≠ up/down semantics.  
5. **Prefer** CSS token edits in `styles.css` + small component aria/copy changes over new dependencies.  

---

## Sources (fetched)

- https://www.ui-skills.com/  
- https://www.ui-skills.com/skills  
- https://www.ui-skills.com/collections  
- https://www.ui-skills.com/collections/design-system-guidelines  
- https://www.ui-skills.com/collections/dashboard-ui  
- https://www.ui-skills.com/collections/empty-state-design  
- https://www.ui-skills.com/skills/vercel-labs/web-design-guidelines  
- https://raw.githubusercontent.com/vercel-labs/web-interface-guidelines/main/command.md  
- https://www.ui-skills.com/skills/jakubkrehel/better-ui  
- https://www.ui-skills.com/skills/jakubkrehel/better-typography  
- https://www.ui-skills.com/skills/jakubkrehel/better-accessibility  
- https://www.ui-skills.com/skills/jakubkrehel/better-layout  
- https://www.ui-skills.com/skills/jakubkrehel/better-writing  
- https://www.ui-skills.com/skills/jakubkrehel/better-colors  
- https://www.ui-skills.com/skills/pbakaus/harden  
- https://www.ui-skills.com/skills/pbakaus/typeset  
- https://www.ui-skills.com/skills/ibelick/baseline-ui  
- https://www.ui-skills.com/skills/emilkowalski/find-animation-opportunities  

Local: `design/redesign-2026-09-30/GATE-REPORT.md`, `web/src/styles.css`, `web/src/components/*`, `web/src/App.tsx`, `web/src/i18n.tsx`.


---

## Pass 2026-09-30b (Pulse / trust UI)

Re-ran Top 8 after `feat(web): multi-source trust UX` + wordmark pulse. Prior Top 8 from `f9ea4fc` still stands. New craft: skip link, `@media (hover: hover)` gating, trust filter/details hit areas + pretty text, i18n source-chip labels, empty single-source CTA. See `design/UI-SKILLS-PASS-2026-09-30b.md`.
