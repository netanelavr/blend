/** Shared types for the Phase 2 page. Fixtures and future SQLite adapter share these. */

export type SourceName = "spotify" | "shazam" | "apple";

export interface ChartRow {
  rank: number;
  song_id: string;
  title: string;
  artist: string;
  blended_score: number;
  source_ranks: Record<SourceName, number | null>;
  movement: number | null;
  is_new: boolean;
  weeks_on_chart: number;
  rank_history: (number | null)[];
  _synthetic?: boolean;
}

export interface WeekPayload {
  _synthetic: boolean;
  _label: string;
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
  manifest: {
    gate: string;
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
  };
  songs_index: SongIndexEntry[];
}

export type View =
  | { kind: "home" }
  | { kind: "song"; songId: string };
