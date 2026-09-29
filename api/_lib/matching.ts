/** Cross-source song matching — port of src/israel_music_charts/matching.py */

const ARTIST_TITLE_SPLIT = /\s+-\s+/;
const PARENS = /[\(\[\{].*?[\)\]\}]/g;
const FEAT = /\b(feat\.?|ft\.?|featuring|with|x|vs\.?)\b.*$/i;
const NON_ALNUM = /[^\p{L}\p{N}\s]+/gu;
const WS = /\s+/g;

export function splitArtistTitle(combined: string): [string, string] {
  const parts = combined.trim().split(ARTIST_TITLE_SPLIT);
  if (parts.length >= 2) {
    return [parts[0].trim(), parts.slice(1).join(" - ").trim()];
  }
  return ["", combined.trim()];
}

export function normalizeText(value: string): string {
  if (!value) return "";
  let text = value.normalize("NFKC").toLowerCase().trim();
  text = text.replace(PARENS, " ");
  text = text.replace(FEAT, " ");
  text = text.replace(NON_ALNUM, " ");
  text = text.replace(WS, " ").trim();
  return text;
}

/** Stable cross-source key used for song matching / upsert. */
export function matchKey(artist: string, title: string): string {
  return `${normalizeText(artist)}::${normalizeText(title)}`;
}
