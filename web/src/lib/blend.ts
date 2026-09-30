/**
 * Rank-blend: average of normalized per-source ranks.
 * Absent source → penalty rank (default 101 for chart_size 100).
 * Lower blended score = better. See notes/RANK_BLEND.md.
 *
 * Sources: Apple Music, Shazam, kworb/Spotify (equal weight).
 */
import type { SourceName } from "../types";

export const DEFAULT_CHART_SIZE = 100;
export const DEFAULT_PENALTY_RANK = 101;
export const SOURCES: SourceName[] = ["apple", "shazam", "kworb"];

export function normalizeRank(
  rank: number | null | undefined,
  chartSize = DEFAULT_CHART_SIZE,
  penaltyRank = DEFAULT_PENALTY_RANK
): number {
  if (rank == null) return penaltyRank / chartSize;
  return rank / chartSize;
}

export function blendedScore(
  sourceRanks: Partial<Record<SourceName, number | null>>,
  chartSize = DEFAULT_CHART_SIZE,
  penaltyRank = DEFAULT_PENALTY_RANK
): number {
  const scores = SOURCES.map((s) =>
    normalizeRank(sourceRanks[s], chartSize, penaltyRank)
  );
  return scores.reduce((a, b) => a + b, 0) / scores.length;
}
