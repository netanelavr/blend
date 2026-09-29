# Rank blend formula (equal-weight normalized ranks)

**Status:** proposal for Phase 2 UI / post–Gate 1 blend.  
**Sources:** Spotify (kworb), Shazam, Apple Music — equal weight.  
**Chart depth used for normalization:** `CHART_SIZE = 100`.  
**Absence penalty:** `PENALTY_RANK = 101`.

## Formula

For each source \(s\):

\[
\text{score}_s =
\begin{cases}
r_s / 100 & \text{if song present at rank } r_s \\
101 / 100 = 1.01 & \text{if absent}
\end{cases}
\]

Blended score (lower is better):

\[
\text{blend} = \frac{\text{score}_{\text{spotify}} + \text{score}_{\text{shazam}} + \text{score}_{\text{apple}}}{3}
\]

Sort ascending by `blend`, take top 50. Movement = previous week’s blended rank − this week’s blended rank (positive = rose).

Implementation: `web/src/lib/blend.ts`. Fixtures regenerate with the same rule via `scripts/generate_synthetic_fixtures.py`.

## Worked example (synthetic week 2026-W40)

Song **בואי נלך / נס** (`syn-004`) — hero / מזנק השבוע:

| Source   | Rank | Normalized |
|----------|------|------------|
| Spotify  | 8    | 0.08       |
| Shazam   | 3    | 0.03       |
| Apple    | 5    | 0.05       |
| **Blend**|      | **0.05333**|

Compare to **מילים יפות / אודיה** at #1:

| Source   | Rank | Normalized |
|----------|------|------------|
| Spotify  | 1    | 0.01       |
| Shazam   | 2    | 0.02       |
| Apple    | 1    | 0.01       |
| **Blend**|      | **0.01333**|

Absent-source example: if a track is #4 Spotify, #6 Shazam, missing on Apple:

| Source   | Rank | Normalized |
|----------|------|------------|
| Spotify  | 4    | 0.04       |
| Shazam   | 6    | 0.06       |
| Apple    | —    | 1.01       |
| **Blend**|      | **0.3700** |

That penalty pulls the song well outside the blended top 50 unless the other two sources are extremely strong — intentional: a hit on only one platform should not dominate the combined chart.

## Why this shape

- Simple, explainable, equal weights (matches footer copy).
- Normalized ranks keep sources comparable even if raw chart lengths differ slightly.
- Explicit absence penalty avoids “missing = ignore” bias toward songs that only chart on one platform.

After Gate 1 nights of real SQLite sync, re-tune `PENALTY_RANK` / weights only with documented evidence — do not silently change the fixture-era formula without a note here.
