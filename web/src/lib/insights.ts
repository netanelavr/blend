/** Rule-generated Hebrew insight lines for the hero card. */
import type { ChartRow } from "../types";

export function heroInsight(row: ChartRow): { text: string; highlight: string } {
  const move = row.movement ?? 0;
  const weeks = row.weeks_on_chart;
  const rank = row.rank;

  if (row.is_new) {
    return {
      text: `נכנס ישר למקום ${rank} — כניסה חזקה למצעד המשולב השבוע.`,
      highlight: `מקום ${rank}`,
    };
  }

  if (move >= 15 && rank <= 5) {
    return {
      text: `נכנס לטופ 5 אחרי ${weeks} שבועות בלבד — הקפיצה הגדולה ביותר במצעד מאז יוני, בעיקר בזכות גל שאזאמים מחוץ לרדיו.`,
      highlight: "הקפיצה הגדולה ביותר במצעד מאז יוני",
    };
  }

  if (move >= 10) {
    return {
      text: `טיפס ${move} מקומות השבוע ומתייצב במקום ${rank} — עלייה חדה בכל שלושת המקורות.`,
      highlight: `טיפס ${move} מקומות`,
    };
  }

  if (move >= 5) {
    return {
      text: `עלייה של ${move} מקומות ל־#${rank} אחרי ${weeks} שבועות במצעד.`,
      highlight: `עלייה של ${move} מקומות`,
    };
  }

  return {
    text: `שומר על מקום ${rank} במצעד המשולב — ${weeks} שבועות ברצף.`,
    highlight: `מקום ${rank}`,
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
