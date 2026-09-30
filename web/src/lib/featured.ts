import type { ChartRow } from "../types";

export type FeaturedKind = "climb" | "debut";

export type FeaturedPick = {
  row: ChartRow;
  kind: FeaturedKind;
};

/**
 * Featured card selection:
 * 1) Biggest positive week-over-week climb (never movement ≤ 0).
 * 2) Else best debut (is_new, lowest rank).
 * 3) Else null → hide the card.
 *
 * Re-derives from the live chart so stale export heroes (e.g. #1 debut
 * labeled as climber with null movement) cannot show "0 places this week".
 */
export function pickFeatured(chart: ChartRow[]): FeaturedPick | null {
  const climbers = chart.filter(
    (r) => typeof r.movement === "number" && r.movement > 0
  );
  if (climbers.length) {
    const row = climbers.reduce((best, r) => {
      const bm = best.movement ?? 0;
      const rm = r.movement ?? 0;
      if (rm > bm) return r;
      if (rm === bm && r.rank < best.rank) return r;
      return best;
    });
    return { row, kind: "climb" };
  }

  const debuts = chart.filter((r) => r.is_new);
  if (debuts.length) {
    const row = debuts.reduce((best, r) => (r.rank < best.rank ? r : best));
    return { row, kind: "debut" };
  }

  return null;
}
