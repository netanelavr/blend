/** Hebrew block — apply lang=he only when the string itself is Hebrew. */
const HEBREW_RE = /[\u0590-\u05FF]/;

export function heLangProps(text: string): { lang?: "he"; dir: "auto" } {
  return HEBREW_RE.test(text) ? { lang: "he", dir: "auto" } : { dir: "auto" };
}
