/** Shared types for the Phase 2 page. Fixtures and future SQLite adapter share these. */

/** Chart sources: Apple Music, Shazam, and kworb (Spotify ranks via kworb). */
export type SourceName = "apple" | "shazam" | "kworb";

/** ISO 3166-1 alpha-2 territory codes supported by the picker. */
export type CountryCode =
  | "IL"
  | "US"
  | "GB"
  | "DE"
  | "FR"
  | "BR"
  | "JP"
  | "KR"
  | "AU"
  | "CA"
  | "ES"
  | "IT";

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
  { code: "US", nameEn: "United States", nameHe: "ארצות הברית", flag: "🇺🇸" },
  { code: "GB", nameEn: "United Kingdom", nameHe: "בריטניה", flag: "🇬🇧" },
  { code: "DE", nameEn: "Germany", nameHe: "גרמניה", flag: "🇩🇪" },
  { code: "FR", nameEn: "France", nameHe: "צרפת", flag: "🇫🇷" },
  { code: "BR", nameEn: "Brazil", nameHe: "ברזיל", flag: "🇧🇷" },
  { code: "JP", nameEn: "Japan", nameHe: "יפן", flag: "🇯🇵" },
  { code: "KR", nameEn: "South Korea", nameHe: "דרום קוריאה", flag: "🇰🇷" },
  { code: "AU", nameEn: "Australia", nameHe: "אוסטרליה", flag: "🇦🇺" },
  { code: "CA", nameEn: "Canada", nameHe: "קנדה", flag: "🇨🇦" },
  { code: "ES", nameEn: "Spain", nameHe: "ספרד", flag: "🇪🇸" },
  { code: "IT", nameEn: "Italy", nameHe: "איטליה", flag: "🇮🇹" },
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
