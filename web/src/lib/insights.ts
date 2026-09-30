/** Rule-generated English insight lines for the hero card. */
import type { ChartRow } from "../types";

export function heroInsight(row: ChartRow): { text: string; highlight: string } {
  const move = row.movement ?? 0;
  const weeks = row.weeks_on_chart;
  const rank = row.rank;

  if (row.is_new) {
    return {
      text: `Entered straight at #${rank} — a strong debut on the blended chart this week.`,
      highlight: `#${rank}`,
    };
  }

  if (move >= 15 && rank <= 5) {
    return {
      text: `Broke into the top 5 after only ${weeks} weeks — the biggest climb on the chart since June, driven mostly by a wave of off-radio Shazams.`,
      highlight: "the biggest climb on the chart since June",
    };
  }

  if (move >= 10) {
    return {
      text: `Climbed ${move} places this week and sits at #${rank} — a sharp rise across all three sources.`,
      highlight: `Climbed ${move} places`,
    };
  }

  if (move >= 5) {
    return {
      text: `Up ${move} places to #${rank} after ${weeks} weeks on the chart.`,
      highlight: `Up ${move} places`,
    };
  }

  return {
    text: `Holding #${rank} on the blended chart — ${weeks} weeks running.`,
    highlight: `#${rank}`,
  };
}

export function splitInsight(
  text: string,
  highlight: string
): { before: string; highlight: string; after: string } {
  const idx = text.indexOf(highlight);
  if (idx < 0) return { before: text, highlight: "", after: "" };
  return {
    before: text.slice(0, idx),
    highlight,
    after: text.slice(idx + highlight.length),
  };
}
