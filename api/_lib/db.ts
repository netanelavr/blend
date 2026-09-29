import { neon, type NeonQueryFunction } from "@neondatabase/serverless";
import { matchKey } from "./matching.js";
import type { ChartRow, ChartType, SourceName } from "./types.js";

let schemaReady = false;
let sql: NeonQueryFunction<false, false> | null = null;

function getSql(): NeonQueryFunction<false, false> {
  if (sql) return sql;
  const url =
    process.env.DATABASE_URL ||
    process.env.POSTGRES_URL ||
    process.env.POSTGRES_PRISMA_URL ||
    "";
  if (!url) {
    throw new Error("DATABASE_URL / POSTGRES_URL is not set");
  }
  sql = neon(url);
  return sql;
}

export function hasDatabaseUrl(): boolean {
  return Boolean(
    process.env.DATABASE_URL ||
      process.env.POSTGRES_URL ||
      process.env.POSTGRES_PRISMA_URL
  );
}

export async function ensureSchema(): Promise<void> {
  if (schemaReady) return;
  const q = getSql();
  await q`
    CREATE TABLE IF NOT EXISTS sync_runs (
      id BIGSERIAL PRIMARY KEY,
      source TEXT NOT NULL,
      chart_type TEXT NOT NULL,
      chart_date DATE NOT NULL,
      fetched_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      status TEXT NOT NULL,
      http_status INTEGER,
      raw_path TEXT,
      row_count INTEGER NOT NULL DEFAULT 0,
      error TEXT,
      source_detail TEXT,
      UNIQUE (source, chart_type, chart_date)
    )`;
  await q`
    CREATE TABLE IF NOT EXISTS songs (
      id BIGSERIAL PRIMARY KEY,
      match_key TEXT NOT NULL UNIQUE,
      canonical_artist TEXT NOT NULL,
      canonical_title TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )`;
  await q`
    CREATE TABLE IF NOT EXISTS chart_entries (
      id BIGSERIAL PRIMARY KEY,
      sync_run_id BIGINT NOT NULL REFERENCES sync_runs(id) ON DELETE CASCADE,
      song_id BIGINT REFERENCES songs(id),
      rank INTEGER NOT NULL,
      artist TEXT NOT NULL,
      title TEXT NOT NULL,
      external_id TEXT,
      streams INTEGER,
      peak INTEGER,
      days_or_weeks INTEGER,
      extra_json JSONB,
      UNIQUE (sync_run_id, rank)
    )`;
  await q`CREATE INDEX IF NOT EXISTS idx_chart_entries_song ON chart_entries(song_id)`;
  await q`CREATE INDEX IF NOT EXISTS idx_sync_runs_lookup ON sync_runs(source, chart_type, chart_date)`;
  schemaReady = true;
}

export async function getExistingRun(
  source: SourceName,
  chartType: ChartType,
  chartDate: string
): Promise<{
  id: number;
  status: string;
  row_count: number;
  source_detail: string | null;
} | null> {
  const q = getSql();
  const rows = await q`
    SELECT id, status, row_count, source_detail
    FROM sync_runs
    WHERE source = ${source} AND chart_type = ${chartType} AND chart_date = ${chartDate}::date
    LIMIT 1`;
  if (!rows[0]) return null;
  return {
    id: Number(rows[0].id),
    status: String(rows[0].status),
    row_count: Number(rows[0].row_count ?? 0),
    source_detail:
      rows[0].source_detail != null ? String(rows[0].source_detail) : null,
  };
}

async function upsertSong(artist: string, title: string): Promise<number> {
  const key = matchKey(artist, title);
  const q = getSql();
  const rows = await q`
    INSERT INTO songs (match_key, canonical_artist, canonical_title)
    VALUES (${key}, ${artist}, ${title})
    ON CONFLICT (match_key) DO UPDATE SET
      canonical_artist = EXCLUDED.canonical_artist,
      canonical_title = EXCLUDED.canonical_title,
      updated_at = NOW()
    RETURNING id`;
  return Number(rows[0].id);
}

export async function upsertSyncRun(opts: {
  source: SourceName;
  chartType: ChartType;
  chartDate: string;
  status: string;
  httpStatus: number | null;
  rawPath: string | null;
  rowCount: number;
  error: string | null;
  sourceDetail: string | null;
  rows: ChartRow[];
}): Promise<number> {
  await ensureSchema();
  const q = getSql();

  const existing = await getExistingRun(
    opts.source,
    opts.chartType,
    opts.chartDate
  );
  let runId: number;

  if (existing) {
    await q`DELETE FROM chart_entries WHERE sync_run_id = ${existing.id}`;
    const rows = await q`
      UPDATE sync_runs SET
        fetched_at = NOW(),
        status = ${opts.status},
        http_status = ${opts.httpStatus},
        raw_path = ${opts.rawPath},
        row_count = ${opts.rowCount},
        error = ${opts.error},
        source_detail = ${opts.sourceDetail}
      WHERE id = ${existing.id}
      RETURNING id`;
    runId = Number(rows[0].id);
  } else {
    const rows = await q`
      INSERT INTO sync_runs (
        source, chart_type, chart_date, status, http_status,
        raw_path, row_count, error, source_detail
      ) VALUES (
        ${opts.source}, ${opts.chartType}, ${opts.chartDate}::date, ${opts.status},
        ${opts.httpStatus}, ${opts.rawPath}, ${opts.rowCount}, ${opts.error}, ${opts.sourceDetail}
      )
      RETURNING id`;
    runId = Number(rows[0].id);
  }

  for (const row of opts.rows) {
    const songId = await upsertSong(row.artist, row.title);
    const extra = row.extra ? JSON.stringify(row.extra) : null;
    await q`
      INSERT INTO chart_entries (
        sync_run_id, song_id, rank, artist, title, external_id,
        streams, peak, days_or_weeks, extra_json
      ) VALUES (
        ${runId}, ${songId}, ${row.rank}, ${row.artist}, ${row.title},
        ${row.external_id ?? null}, ${row.streams ?? null}, ${row.peak ?? null},
        ${row.days_or_weeks ?? null}, ${extra}::jsonb
      )
      ON CONFLICT (sync_run_id, rank) DO UPDATE SET
        song_id = EXCLUDED.song_id,
        artist = EXCLUDED.artist,
        title = EXCLUDED.title,
        external_id = EXCLUDED.external_id,
        streams = EXCLUDED.streams,
        peak = EXCLUDED.peak,
        days_or_weeks = EXCLUDED.days_or_weeks,
        extra_json = EXCLUDED.extra_json`;
  }

  return runId;
}

export interface DbChartRow {
  rank: number;
  artist: string;
  title: string;
  match_key: string;
  song_id: number;
  external_id: string | null;
}

export async function loadLatestDailyChart(
  source: SourceName
): Promise<{ chart_date: string; rows: DbChartRow[] } | null> {
  await ensureSchema();
  const q = getSql();
  const runs = await q`
    SELECT id, chart_date::text AS chart_date
    FROM sync_runs
    WHERE source = ${source} AND chart_type = 'daily' AND status = 'success'
    ORDER BY chart_date DESC
    LIMIT 1`;
  if (!runs[0]) return null;
  const runId = Number(runs[0].id);
  const chartDate = String(runs[0].chart_date);
  const rows = await q`
    SELECT ce.rank, ce.artist, ce.title, s.match_key, s.id AS song_id, ce.external_id
    FROM chart_entries ce
    JOIN songs s ON s.id = ce.song_id
    WHERE ce.sync_run_id = ${runId}
    ORDER BY ce.rank ASC`;
  return {
    chart_date: chartDate,
    rows: rows.map((r) => ({
      rank: Number(r.rank),
      artist: String(r.artist),
      title: String(r.title),
      match_key: String(r.match_key),
      song_id: Number(r.song_id),
      external_id: r.external_id != null ? String(r.external_id) : null,
    })),
  };
}
