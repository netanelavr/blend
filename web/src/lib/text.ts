/** Hebrew block — apply lang=he only when the string itself is Hebrew. */
const HEBREW_RE = /[\u0590-\u05FF]/;

/** Props for mixed Hebrew/Latin titles & artists (bidi + ellipsis-friendly). */
export function heLangProps(text: string): { lang?: "he"; dir: "auto"; className?: string } {
  return HEBREW_RE.test(text)
    ? { lang: "he", dir: "auto" }
    : { dir: "auto" };
}

/** True when the string contains Hebrew letters. */
export function hasHebrew(text: string): boolean {
  return HEBREW_RE.test(text);
}

/** lang=he when Hebrew; no dir — keeps LTR list cells start-aligned (no RTL flush). */
export function heLangOnly(text: string): { lang?: "he" } {
  return HEBREW_RE.test(text) ? { lang: "he" } : {};
}

/**
 * Canonical weeks-on-chart for UI copy.
 * Prefer explicit weeks_on_chart; fall back to distinct appearances; never use raw
 * rank_history length (daily sync can emit multiple points inside one ISO week).
 */
export function weeksOnChartTruth(opts: {
  weeks_on_chart?: number | null;
  appearances?: { year: number; week: number }[];
}): number {
  if (typeof opts.weeks_on_chart === "number" && opts.weeks_on_chart >= 0) {
    return opts.weeks_on_chart;
  }
  const apps = opts.appearances ?? [];
  if (apps.length) {
    const keys = new Set(apps.map((a) => `${a.year}-W${a.week}`));
    return keys.size;
  }
  return 0;
}

/** One appearance week key → stable id for dedupe / labels. */
export function weekKey(a: { year: number; week: number }): string {
  return `${a.year}-W${String(a.week).padStart(2, "0")}`;
}

export type ClimbAppearance = {
  year: number;
  week: number;
  rank: number;
};

/**
 * Single source of truth for climb trajectory UI.
 * Prefer distinct ISO-week appearances (one point each). Never invent phantom
 * "W1" placeholders or extra daily-sync points inside one ISO week.
 * Falls back to collapsing rank_history to weeks_on_chart when appearances
 * are missing (e.g. chart row without index lookup).
 */
export function climbTrajectory(opts: {
  appearances?: ClimbAppearance[] | null;
  rank_history?: (number | null)[] | null;
  weeks_on_chart?: number | null;
  /** Fallback label for a single collapsed point when no appearances. */
  fallbackWeekLabel?: string;
}): {
  history: (number | null)[];
  weekLabels: string[];
  weeks: number;
} {
  const weeks = weeksOnChartTruth({
    weeks_on_chart: opts.weeks_on_chart,
    appearances: opts.appearances ?? undefined,
  });
  const apps = opts.appearances ?? [];
  if (apps.length > 0) {
    const byKey = new Map<string, ClimbAppearance>();
    for (const a of apps) {
      byKey.set(weekKey(a), a);
    }
    const uniq = [...byKey.values()].sort(
      (a, b) => a.year - b.year || a.week - b.week
    );
    return {
      history: uniq.map((a) => a.rank),
      weekLabels: uniq.map((a) => weekKey(a)),
      weeks: weeks || uniq.length,
    };
  }

  const hist = opts.rank_history ?? [];
  const n =
    weeks > 0 ? Math.min(weeks, Math.max(hist.length, 0)) : hist.length;
  const sliced = n > 0 ? hist.slice(-n) : hist.slice(-1);
  const labels =
    sliced.length === 1 && opts.fallbackWeekLabel
      ? [opts.fallbackWeekLabel]
      : sliced.map((_, i) => `W${i + 1}`);
  return {
    history: sliced.length ? sliced : hist.slice(-1),
    weekLabels: labels,
    weeks: weeks || sliced.length,
  };
}
