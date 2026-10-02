/**
 * Chart metric helpers.
 *
 * Rise velocity formula
 * ---------------------
 * Looking at the last VELOCITY_WINDOW weeks of rank_history (oldest→newest),
 * if both endpoints are non-null:
 *   velocity = (rank_at_window_start − rank_now) / VELOCITY_WINDOW
 * Positive = climbed (smaller rank numbers). Null when history is too short
 * or either endpoint is missing.
 */
import type { ChartRow, DominantArtist, SourceName } from "../types";
import { SOURCES } from "./blend";

export const VELOCITY_WINDOW = 4;

export function sourcesPresent(ranks: Partial<Record<SourceName, number | null>>): SourceName[] {
  return SOURCES.filter((s) => ranks[s] != null);
}

export function sourceOverlap(ranks: Partial<Record<SourceName, number | null>>): number {
  return sourcesPresent(ranks).length;
}

export function appleShazamGap(ranks: Partial<Record<SourceName, number | null>>): number | null {
  const apple = ranks.apple;
  const shazam = ranks.shazam;
  if (apple == null || shazam == null) return null;
  return apple - shazam;
}

export function riseVelocity(rankHistory: (number | null)[]): number | null {
  if (rankHistory.length < 2) return null;
  const window = rankHistory.slice(-VELOCITY_WINDOW);
  if (window.length < 2) return null;
  const start = window[0];
  const end = window[window.length - 1];
  if (start == null || end == null) return null;
  return (start - end) / (window.length - 1 || 1);
}

export function peakFromHistory(rankHistory: (number | null)[], currentRank: number): number {
  const nums = rankHistory.filter((r): r is number => r != null);
  if (nums.length === 0) return currentRank;
  return Math.min(currentRank, ...nums);
}

export function dominantArtists(rows: ChartRow[], limit = 6): DominantArtist[] {
  const map = new Map<string, { song_count: number; best_rank: number }>();
  for (const row of rows) {
    const cur = map.get(row.artist);
    if (!cur) {
      map.set(row.artist, { song_count: 1, best_rank: row.rank });
    } else {
      cur.song_count += 1;
      cur.best_rank = Math.min(cur.best_rank, row.rank);
    }
  }
  return [...map.entries()]
    .map(([artist, v]) => ({ artist, ...v }))
    .sort((a, b) => b.song_count - a.song_count || a.best_rank - b.best_rank)
    .slice(0, limit);
}

export function enrichRowMetrics(
  row: Omit<ChartRow, "source_overlap" | "sources_present" | "rise_velocity" | "apple_shazam_gap" | "peak_rank"> & {
    peak_rank?: number;
  }
): ChartRow {
  const present = sourcesPresent(row.source_ranks);
  return {
    ...row,
    peak_rank: row.peak_rank ?? peakFromHistory(row.rank_history, row.rank),
    source_overlap: present.length,
    sources_present: present,
    rise_velocity: riseVelocity(row.rank_history),
    apple_shazam_gap: appleShazamGap(row.source_ranks),
  };
}

/** Format rise velocity for UI: drop trailing .0 (7 not 7.0). */
export function formatRiseVelocity(velocity: number, signed = false): string {
  const rounded = Math.round(velocity * 10) / 10;
  const body = Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
  if (!signed) return body;
  if (rounded > 0) return `+${body}`;
  return body; // negative already has minus; zero stays "0"
}

/**
 * Show velocity beside "N places this week" only when it adds a real
 * multi-week story — not when it just echoes this week's move (2-point
 * history → velocity ≈ movement) and not when it's a tiny average next
 * to a one-week spike (looks broken across countries).
 */
export function shouldShowRiseVelocity(
  velocity: number | null | undefined,
  movement: number | null | undefined,
  rankHistory?: readonly (number | null)[] | null,
): boolean {
  if (velocity == null || !(velocity > 0)) return false;
  const points = (rankHistory ?? []).filter((r): r is number => r != null).length;
  if (points < 3) return false;
  if (movement != null && Math.abs(velocity - movement) < 0.05) return false;
  if (movement != null && movement > 0 && velocity < movement * 0.45) return false;
  return true;
}

