import type { Locale } from "../i18n";
import type { ChartRow } from "../types";

/**
 * Additive color only — never restate places / rank / weeks already shown
 * in the climber metrics row (▲ N places · Velocity · Peak · weeks).
 * Return empty text when there is nothing non-redundant to say.
 */
export function heroInsight(row: ChartRow, locale: Locale): { text: string; highlight: string } {
  const move = row.movement ?? 0;
  const weeks = row.weeks_on_chart;
  const rank = row.rank;
  const overlap = row.source_overlap ?? 0;

  if (row.is_new) {
    return locale === "he"
      ? { text: "פתיחה חזקה במצעד המשולב השבוע.", highlight: "פתיחה חזקה" }
      : { text: "A strong debut on the blended chart this week.", highlight: "strong debut" };
  }

  if (move >= 15 && rank <= 5) {
    return locale === "he"
      ? {
          text: `נכנס לחמישייה הראשונה אחרי ${weeks} שבועות בלבד — הזינוק הגדול במצעד מאז יוני.`,
          highlight: "הזינוק הגדול במצעד מאז יוני",
        }
      : {
          text: `Broke into the top 5 after only ${weeks} weeks — the biggest climb on the chart since June.`,
          highlight: "the biggest climb on the chart since June",
        };
  }

  if (move >= 10) {
    if (overlap >= 3) {
      return locale === "he"
        ? { text: "עלייה חדה בכל שלושת המקורות.", highlight: "עלייה חדה" }
        : { text: "A sharp rise across all three sources.", highlight: "sharp rise" };
    }
    return { text: "", highlight: "" };
  }

  if (move >= 5) {
    // Metrics already cover places + peak + weeks — no additive line.
    return { text: "", highlight: "" };
  }

  // Holding / small move: skip restating #rank and weeks.
  return { text: "", highlight: "" };
}

export function splitInsight(text: string, highlight: string): { before: string; highlight: string; after: string } {
  const idx = text.indexOf(highlight);
  if (idx < 0) return { before: text, highlight: "", after: "" };
  return { before: text.slice(0, idx), highlight, after: text.slice(idx + highlight.length) };
}
