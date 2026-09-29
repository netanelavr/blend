export type SourceName = "apple" | "shazam" | "spotify";
export type ChartType = "daily" | "weekly";

export interface ChartRow {
  rank: number;
  artist: string;
  title: string;
  external_id?: string | null;
  streams?: number | null;
  peak?: number | null;
  days_or_weeks?: number | null;
  extra?: Record<string, unknown>;
}

export interface FetchResult {
  source: SourceName;
  chart_type: ChartType;
  chart_date: string;
  http_status: number;
  raw_bytes: Uint8Array;
  raw_content_type: string;
  rows: ChartRow[];
  source_detail: string;
  error?: string | null;
}

export function fetchOk(r: FetchResult): boolean {
  return !r.error && r.rows.length > 0;
}

export interface SyncSummary {
  source: string;
  chart_type: string;
  chart_date: string;
  status: "success" | "skipped" | "error";
  reason?: string;
  run_id?: number;
  existing_run_id?: number;
  row_count?: number;
  http_status?: number;
  source_detail?: string | null;
  raw_path?: string | null;
  error?: string | null;
  top3?: { rank: number; artist: string; title: string }[];
}
