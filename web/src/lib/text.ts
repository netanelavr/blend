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

