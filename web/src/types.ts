/** Shared types for the Phase 2 page. Fixtures and future SQLite adapter share these. */

/** Chart sources: Apple Music, Shazam, and kworb (Spotify ranks via kworb). */
export type SourceName = "apple" | "shazam" | "kworb";

/** ISO 3166-1 alpha-2 territory codes supported by the picker. */
export type CountryCode =
  | "IL"
  | "AE"
  | "AR"
  | "AT"
  | "AU"
  | "BE"
  | "BG"
  | "BR"
  | "BY"
  | "CA"
  | "CH"
  | "CL"
  | "CO"
  | "CR"
  | "CZ"
  | "DE"
  | "DK"
  | "EC"
  | "EG"
  | "ES"
  | "FI"
  | "FR"
  | "GB"
  | "GR"
  | "HU"
  | "ID"
  | "IE"
  | "IN"
  | "IT"
  | "JP"
  | "KR"
  | "KZ"
  | "MA"
  | "MX"
  | "MY"
  | "NG"
  | "NL"
  | "NO"
  | "NZ"
  | "PE"
  | "PH"
  | "PL"
  | "PT"
  | "RO"
  | "RU"
  | "SA"
  | "SE"
  | "SG"
  | "TH"
  | "TR"
  | "TW"
  | "UA"
  | "US"
  | "UY"
  | "VE"
  | "VN"
  | "ZA";

export interface CountryMeta {
  code: CountryCode;
  /** English label */
  nameEn: string;
  /** Hebrew label */
  nameHe: string;
  flag: string;
}

export const COUNTRIES: CountryMeta[] = [
  { code: "IL", nameEn: "Israel", nameHe: "ישראל", flag: "🇮🇱" },
  { code: "AE", nameEn: "United Arab Emirates", nameHe: "איחוד האמירויות", flag: "🇦🇪" },
  { code: "AR", nameEn: "Argentina", nameHe: "ארגנטינה", flag: "🇦🇷" },
  { code: "AT", nameEn: "Austria", nameHe: "אוסטריה", flag: "🇦🇹" },
  { code: "AU", nameEn: "Australia", nameHe: "אוסטרליה", flag: "🇦🇺" },
  { code: "BE", nameEn: "Belgium", nameHe: "בלגיה", flag: "🇧🇪" },
  { code: "BG", nameEn: "Bulgaria", nameHe: "בולגריה", flag: "🇧🇬" },
  { code: "BR", nameEn: "Brazil", nameHe: "ברזיל", flag: "🇧🇷" },
  { code: "BY", nameEn: "Belarus", nameHe: "בלארוס", flag: "🇧🇾" },
  { code: "CA", nameEn: "Canada", nameHe: "קנדה", flag: "🇨🇦" },
  { code: "CH", nameEn: "Switzerland", nameHe: "שווייץ", flag: "🇨🇭" },
  { code: "CL", nameEn: "Chile", nameHe: "צ׳ילה", flag: "🇨🇱" },
  { code: "CO", nameEn: "Colombia", nameHe: "קולומביה", flag: "🇨🇴" },
  { code: "CR", nameEn: "Costa Rica", nameHe: "קוסטה ריקה", flag: "🇨🇷" },
  { code: "CZ", nameEn: "Czechia", nameHe: "צ׳כיה", flag: "🇨🇿" },
  { code: "DE", nameEn: "Germany", nameHe: "גרמניה", flag: "🇩🇪" },
  { code: "DK", nameEn: "Denmark", nameHe: "דנמרק", flag: "🇩🇰" },
  { code: "EC", nameEn: "Ecuador", nameHe: "אקוודור", flag: "🇪🇨" },
  { code: "EG", nameEn: "Egypt", nameHe: "מצרים", flag: "🇪🇬" },
  { code: "ES", nameEn: "Spain", nameHe: "ספרד", flag: "🇪🇸" },
  { code: "FI", nameEn: "Finland", nameHe: "פינלנד", flag: "🇫🇮" },
  { code: "FR", nameEn: "France", nameHe: "צרפת", flag: "🇫🇷" },
  { code: "GB", nameEn: "United Kingdom", nameHe: "בריטניה", flag: "🇬🇧" },
  { code: "GR", nameEn: "Greece", nameHe: "יוון", flag: "🇬🇷" },
  { code: "HU", nameEn: "Hungary", nameHe: "הונגריה", flag: "🇭🇺" },
  { code: "ID", nameEn: "Indonesia", nameHe: "אינדונזיה", flag: "🇮🇩" },
  { code: "IE", nameEn: "Ireland", nameHe: "אירלנד", flag: "🇮🇪" },
  { code: "IN", nameEn: "India", nameHe: "הודו", flag: "🇮🇳" },
  { code: "IT", nameEn: "Italy", nameHe: "איטליה", flag: "🇮🇹" },
  { code: "JP", nameEn: "Japan", nameHe: "יפן", flag: "🇯🇵" },
  { code: "KR", nameEn: "South Korea", nameHe: "דרום קוריאה", flag: "🇰🇷" },
  { code: "KZ", nameEn: "Kazakhstan", nameHe: "קזחסטן", flag: "🇰🇿" },
  { code: "MA", nameEn: "Morocco", nameHe: "מרוקו", flag: "🇲🇦" },
  { code: "MX", nameEn: "Mexico", nameHe: "מקסיקו", flag: "🇲🇽" },
  { code: "MY", nameEn: "Malaysia", nameHe: "מלזיה", flag: "🇲🇾" },
  { code: "NG", nameEn: "Nigeria", nameHe: "ניגריה", flag: "🇳🇬" },
  { code: "NL", nameEn: "Netherlands", nameHe: "הולנד", flag: "🇳🇱" },
  { code: "NO", nameEn: "Norway", nameHe: "נורווגיה", flag: "🇳🇴" },
  { code: "NZ", nameEn: "New Zealand", nameHe: "ניו זילנד", flag: "🇳🇿" },
  { code: "PE", nameEn: "Peru", nameHe: "פרו", flag: "🇵🇪" },
  { code: "PH", nameEn: "Philippines", nameHe: "הפיליפינים", flag: "🇵🇭" },
  { code: "PL", nameEn: "Poland", nameHe: "פולין", flag: "🇵🇱" },
  { code: "PT", nameEn: "Portugal", nameHe: "פורטוגל", flag: "🇵🇹" },
  { code: "RO", nameEn: "Romania", nameHe: "רומניה", flag: "🇷🇴" },
  { code: "RU", nameEn: "Russia", nameHe: "רוסיה", flag: "🇷🇺" },
  { code: "SA", nameEn: "Saudi Arabia", nameHe: "ערב הסעודית", flag: "🇸🇦" },
  { code: "SE", nameEn: "Sweden", nameHe: "שוודיה", flag: "🇸🇪" },
  { code: "SG", nameEn: "Singapore", nameHe: "סינגפור", flag: "🇸🇬" },
  { code: "TH", nameEn: "Thailand", nameHe: "תאילנד", flag: "🇹🇭" },
  { code: "TR", nameEn: "Turkey", nameHe: "טורקיה", flag: "🇹🇷" },
  { code: "TW", nameEn: "Taiwan", nameHe: "טייוואן", flag: "🇹🇼" },
  { code: "UA", nameEn: "Ukraine", nameHe: "אוקראינה", flag: "🇺🇦" },
  { code: "US", nameEn: "United States", nameHe: "ארצות הברית", flag: "🇺🇸" },
  { code: "UY", nameEn: "Uruguay", nameHe: "אורוגוואי", flag: "🇺🇾" },
  { code: "VE", nameEn: "Venezuela", nameHe: "ונצואלה", flag: "🇻🇪" },
  { code: "VN", nameEn: "Vietnam", nameHe: "וייטנאם", flag: "🇻🇳" },
  { code: "ZA", nameEn: "South Africa", nameHe: "דרום אפריקה", flag: "🇿🇦" },
];

export const DEFAULT_COUNTRY: CountryCode = "IL";

export interface ChartRow {
  rank: number;
  song_id: string;
  title: string;
  artist: string;
  blended_score: number;
  source_ranks: Record<SourceName, number | null>;
  /** Week-over-week change: previous_rank − current_rank (positive = rose). */
  movement: number | null;
  /** First-ever appearance on this territory's chart. */
  is_new: boolean;
  /** Returned after at least one prior appearance and a gap week. */
  is_reentry: boolean;
  weeks_on_chart: number;
  /** Best (lowest) blended rank across known history for this territory. */
  peak_rank: number;
  rank_history: (number | null)[];
  /** How many of the three sources list this song this week (1–3). */
  source_overlap: number;
  sources_present: SourceName[];
  /**
   * Rise velocity: ranks gained over the last VELOCITY_WINDOW weeks, averaged.
   * Formula: (rank_{t−N} − rank_t) / N when both ends exist; else null.
   * Positive = climbing (lower rank numbers). See web/src/lib/metrics.ts.
   */
  rise_velocity: number | null;
  /** apple_rank − shazam_rank when both present; negative = Apple Music ranks higher. */
  apple_shazam_gap: number | null;
  _synthetic?: boolean;
}

export interface DominantArtist {
  artist: string;
  song_count: number;
  best_rank: number;
}

export interface WeekPayload {
  _synthetic: boolean;
  _label: string;
  country: CountryCode;
  week: number;
  year: number;
  week_label: string;
  chart_date: string;
  chart_date_display: string;
  sources: SourceName[];
  blend: {
    formula: string;
    chart_size: number;
    penalty_rank: number;
    top_n: number;
  };
  chart: ChartRow[];
}

export interface SongIndexEntry {
  song_id: string;
  title: string;
  artist: string;
  weeks_on_chart: number;
  peak_rank: number;
  latest_rank: number | null;
  rank_history: (number | null)[];
  appearances: {
    year: number;
    week: number;
    chart_date: string;
    rank: number;
  }[];
  _synthetic?: boolean;
}

export interface PageBundle {
  _synthetic: boolean;
  _label: string;
  country: CountryCode;
  manifest: {
    gate: string;
    country: CountryCode;
    /** ISO timestamp from export/sync when present (live IL + fixtures). */
    generated_at?: string;
    latest: { year: number; week: number; chart_date: string; hero_song_id: string };
    blend_formula: {
      name: string;
      description: string;
      chart_size: number;
      penalty_rank: number;
      sources: SourceName[];
      weights: string;
    };
  };
  latest_week: WeekPayload;
  hero: ChartRow;
  sections: {
    newcomers: ChartRow[];
    droppers: ChartRow[];
    long_runners: ChartRow[];
    dominant_artists: DominantArtist[];
  };
  songs_index: SongIndexEntry[];
}

export type View =
  | { kind: "home" }
  | { kind: "song"; songId: string };
