import type { Locale } from "../i18n";
import type { ChartRow } from "../types";

export function heroInsight(row: ChartRow, locale: Locale): { text: string; highlight: string } {
  const move = row.movement ?? 0;
  const weeks = row.weeks_on_chart;
  const rank = row.rank;

  if (row.is_new) {
    return locale === "he"
      ? { text: `נכנס ישר למקום #${rank} — פתיחה חזקה במצעד המשולב השבוע.`, highlight: `#${rank}` }
      : { text: `Entered straight at #${rank} — a strong debut on the blended chart this week.`, highlight: `#${rank}` };
  }

  if (move >= 15 && rank <= 5) {
    return locale === "he"
      ? { text: `נכנס לחמישייה הראשונה אחרי ${weeks} שבועות בלבד — הזינוק הגדול במצעד מאז יוני.`, highlight: "הזינוק הגדול במצעד מאז יוני" }
      : { text: `Broke into the top 5 after only ${weeks} weeks — the biggest climb on the chart since June.`, highlight: "the biggest climb on the chart since June" };
  }

  if (move >= 10) {
    return locale === "he"
      ? { text: `עלה ${move} מקומות השבוע ונמצא במקום #${rank} — עלייה חדה בכל שלושת המקורות.`, highlight: `עלה ${move} מקומות` }
      : { text: `Climbed ${move} places this week and sits at #${rank} — a sharp rise across all three sources.`, highlight: `Climbed ${move} places` };
  }

  if (move >= 5) {
    return locale === "he"
      ? { text: `עלה ${move} מקומות למקום #${rank} אחרי ${weeks} שבועות במצעד.`, highlight: `עלה ${move} מקומות` }
      : { text: `Up ${move} places to #${rank} after ${weeks} weeks on the chart.`, highlight: `Up ${move} places` };
  }

  return locale === "he"
    ? { text: `נשאר במקום #${rank} במצעד המשולב — ${weeks} שבועות ברצף.`, highlight: `#${rank}` }
    : { text: `Holding #${rank} on the blended chart — ${weeks} weeks running.`, highlight: `#${rank}` };
}

export function splitInsight(text: string, highlight: string): { before: string; highlight: string; after: string } {
  const idx = text.indexOf(highlight);
  if (idx < 0) return { before: text, highlight: "", after: "" };
  return { before: text.slice(0, idx), highlight, after: text.slice(idx + highlight.length) };
}
