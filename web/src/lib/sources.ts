/**
 * Shared source labels + chart view filtering.
 * Data model keys stay apple | shazam | kworb; UI labels say Apple Music / Shazam / Spotify.
 */
import type { ChartRow, SourceName } from "../types";
import { SOURCES } from "./blend";

/** Combined blended chart, or a single source's rank order. */
export type ChartSourceView = "combined" | SourceName;

/** Full display names — never shorten Apple Music to "Apple". */
export const SOURCE_LABEL: Record<SourceName, string> = {
  apple: "Apple Music",
  shazam: "Shazam",
  kworb: "Spotify",
};

/** Compact chip glyphs (A / S / Sp). */
export const SOURCE_SHORT: Record<SourceName, string> = {
  apple: "A",
  shazam: "S",
  kworb: "Sp",
};

export const CHART_SOURCE_VIEWS: ChartSourceView[] = ["combined", ...SOURCES];

export function sourceLabel(source: SourceName): string {
  return SOURCE_LABEL[source];
}

/**
 * Rows for the active chart view.
 * - combined: keep blended order / rank as shipped
 * - single source: only songs present on that source, ordered by that source's rank;
 *   displayed `rank` becomes the per-source rank (real field, not invented)
 *
 * Movement, velocity, and sparkline stay blended-history based — there is no
 * per-source week history in the PageBundle yet.
 */
export function chartRowsForView(rows: ChartRow[], view: ChartSourceView): ChartRow[] {
  if (view === "combined") return rows;
  return rows
    .filter((row) => row.source_ranks[view] != null)
    .map((row) => ({
      ...row,
      rank: row.source_ranks[view] as number,
    }))
    .sort((a, b) => a.rank - b.rank || a.song_id.localeCompare(b.song_id));
}
