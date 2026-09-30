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
