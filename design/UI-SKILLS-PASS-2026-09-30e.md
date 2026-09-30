# UI-skills Top 8 — pass 2026-09-30e (Longest runs)

**Date:** 2026-09-30 (Asia/Jerusalem)  
**Repo:** `pulse` @ `main`  
**Context:** After HE LTR song-cell alignment (`heLangOnly` + LTR isolate, same pattern as chart `e46adb1`). Scope: Longest runs editorial module only.

## Top 8 checklist (scoped)

| # | Item | Result |
|---|------|--------|
| 1 | `focus-visible` | Kept existing `.longest-row:focus-visible` ring (accent 2px). No `outline: none`. |
| 2 | `hover: hover` | Hover background already gated under `@media (hover: hover)`. |
| 3 | Hit targets | Rows stay **≥52px**; `touch-action: manipulation` + cleared tap-highlight on `.longest-row`. |
| 4 | Typography | Title/artist truncate with ellipsis; weeks + rank use `tabular-nums`; list `direction: ltr` so HE titles stay left like EN. |
| 5 | RTL / bidi | `heLangOnly` (lang only, no `dir=auto`); `.longest-text` + `.side-song` / `.longest-artist` force LTR + `unicode-bidi: isolate`. |
| 6 | Reduced motion | Row transition is background-only; killed under global `prefers-reduced-motion`. No decorative motion. |
| 7 | Empty CTAs | `noLongRunners` copy unchanged (text empty — list has no alternate CTA needed). |
| 8 | Layout residual | Columns weeks \| song \| rank pinned LTR; `min-width: 0` + stretch on song cell. |

## Files

- `web/src/components/Sections.tsx`
- `web/src/styles.css`
- `web/src/components/HowCalculated.tsx` (drop leftover via line)
- `web/src/i18n.tsx` (drop unused `sourcesVia`)
- `design/UI-SKILLS-PASS-2026-09-30e.md` (this file)

## Verify

`npm run build` in `web/`.
