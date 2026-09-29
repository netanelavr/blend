import { storeRawSnapshot } from "./blob.js";
import { getExistingRun, hasDatabaseUrl, upsertSyncRun } from "./db.js";
import { fetchAppleDaily } from "./fetchers/apple.js";
import { fetchShazamDaily } from "./fetchers/shazam.js";
import { fetchSpotifyDaily, fetchSpotifyWeekly } from "./fetchers/spotify.js";
import { resolveChartDate } from "./http.js";
import type {
  ChartType,
  FetchResult,
  SourceName,
  SyncSummary,
} from "./types.js";
import { fetchOk } from "./types.js";

const EXT_BY_DETAIL: Record<string, string> = {
  apple_marketingtools_rss: "json",
  itunes_topsongs_rss: "json",
  shazam_official_csv: "csv",
  shazam_kworb_fallback: "html",
  kworb: "html",
};

type Fetcher = () => Promise<FetchResult>;

function plannedJobs(opts: {
  sources: SourceName | "all";
  includeWeekly: boolean;
  chartDate: string;
}): Array<{ source: SourceName; chartType: ChartType; fetch: Fetcher }> {
  const jobs: Array<{ source: SourceName; chartType: ChartType; fetch: Fetcher }> =
    [];
  const all = opts.sources === "all";
  if (all || opts.sources === "apple") {
    jobs.push({
      source: "apple",
      chartType: "daily",
      fetch: () => fetchAppleDaily(opts.chartDate),
    });
  }
  if (all || opts.sources === "shazam") {
    jobs.push({
      source: "shazam",
      chartType: "daily",
      fetch: () => fetchShazamDaily(opts.chartDate),
    });
  }
  if (all || opts.sources === "spotify") {
    jobs.push({
      source: "spotify",
      chartType: "daily",
      fetch: () => fetchSpotifyDaily(opts.chartDate),
    });
    if (opts.includeWeekly) {
      jobs.push({
        source: "spotify",
        chartType: "weekly",
        fetch: () => fetchSpotifyWeekly(opts.chartDate),
      });
    }
  }
  return jobs;
}

async function persist(result: FetchResult): Promise<SyncSummary> {
  if (!hasDatabaseUrl()) {
    return {
      source: result.source,
      chart_type: result.chart_type,
      chart_date: result.chart_date,
      status: "error",
      error: "DATABASE_URL not set — cannot persist",
    };
  }

  if (!fetchOk(result)) {
    const runId = await upsertSyncRun({
      source: result.source,
      chartType: result.chart_type,
      chartDate: result.chart_date,
      status: "error",
      httpStatus: result.http_status,
      rawPath: null,
      rowCount: 0,
      error: result.error || "fetch failed",
      sourceDetail: result.source_detail,
      rows: [],
    });
    return {
      source: result.source,
      chart_type: result.chart_type,
      chart_date: result.chart_date,
      status: "error",
      run_id: runId,
      error: result.error,
      http_status: result.http_status,
      source_detail: result.source_detail,
    };
  }

  const ext = EXT_BY_DETAIL[result.source_detail] || "bin";
  const rawPath = await storeRawSnapshot({
    source: result.source,
    chartType: result.chart_type,
    chartDate: result.chart_date,
    extension: ext,
    body: result.raw_bytes,
    contentType: result.raw_content_type || undefined,
  });

  const runId = await upsertSyncRun({
    source: result.source,
    chartType: result.chart_type,
    chartDate: result.chart_date,
    status: "success",
    httpStatus: result.http_status,
    rawPath,
    rowCount: result.rows.length,
    error: null,
    sourceDetail: result.source_detail,
    rows: result.rows,
  });

  return {
    source: result.source,
    chart_type: result.chart_type,
    chart_date: result.chart_date,
    status: "success",
    run_id: runId,
    row_count: result.rows.length,
    http_status: result.http_status,
    source_detail: result.source_detail,
    raw_path: rawPath,
    top3: result.rows.slice(0, 3).map((r) => ({
      rank: r.rank,
      artist: r.artist,
      title: r.title,
    })),
  };
}

export async function runSync(opts?: {
  sources?: SourceName | "all";
  force?: boolean;
  chartDate?: string | null;
  includeWeekly?: boolean;
}): Promise<SyncSummary[]> {
  const force = opts?.force ?? process.env.IMC_FORCE === "1";
  const chartDate = resolveChartDate(opts?.chartDate);
  const includeWeekly =
    opts?.includeWeekly ?? process.env.IMC_INCLUDE_WEEKLY !== "0";
  const sources = opts?.sources ?? "all";
  const summaries: SyncSummary[] = [];

  for (const job of plannedJobs({ sources, includeWeekly, chartDate })) {
    if (!force && hasDatabaseUrl()) {
      try {
        const existing = await getExistingRun(job.source, job.chartType, chartDate);
        if (existing && existing.status === "success") {
          summaries.push({
            source: job.source,
            chart_type: job.chartType,
            chart_date: chartDate,
            status: "skipped",
            reason: "already synced for this date (idempotent)",
            existing_run_id: existing.id,
            row_count: existing.row_count,
            source_detail: existing.source_detail,
          });
          continue;
        }
      } catch (err) {
        // DB may be cold / schema missing — continue to fetch+persist which ensures schema
        console.warn("pre-check failed:", err);
      }
    }

    let result: FetchResult;
    try {
      result = await job.fetch();
    } catch (err) {
      summaries.push({
        source: job.source,
        chart_type: job.chartType,
        chart_date: chartDate,
        status: "error",
        error: String(err),
      });
      continue;
    }

    summaries.push(await persist(result));
  }

  return summaries;
}

/** Free-tier friendly: one source (and its chart types) per invocation. */
export function runSyncSource(
  source: SourceName,
  opts?: { force?: boolean; chartDate?: string | null; includeWeekly?: boolean }
): Promise<SyncSummary[]> {
  return runSync({ ...opts, sources: source });
}
