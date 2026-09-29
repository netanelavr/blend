import type { ChartType, SourceName } from "./types.js";

export const USER_AGENT =
  process.env.IMC_USER_AGENT ||
  "chart-pulse/0.2 (+https://github.com/netanelavr/chart-pulse; personal non-commercial)";

export const APPLE_MOST_PLAYED_URL =
  "https://rss.applemarketingtools.com/api/v2/il/music/most-played/100/songs.json";
export const APPLE_MARKETINGTOOLS_ALT =
  "https://rss.marketingtools.apple.com/api/v2/il/music/most-played/100/songs.json";
export const ITUNES_TOPSONGS_URL =
  "https://itunes.apple.com/il/rss/topsongs/limit=100/json";
export const SHAZAM_CSV_URL =
  "https://www.shazam.com/services/charts/csv/top-200/israel";
export const SHAZAM_KWORB_URL = "https://kworb.net/charts/shazam/il.html";
export const SPOTIFY_KWORB_DAILY_URL =
  "https://kworb.net/spotify/country/il_daily.html";
export const SPOTIFY_KWORB_WEEKLY_URL =
  "https://kworb.net/spotify/country/il_weekly.html";

const ISRAEL_TZ = "Asia/Jerusalem";

export function israelTodayIso(): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: ISRAEL_TZ,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
}

export function resolveChartDate(override?: string | null): string {
  return override || process.env.IMC_CHART_DATE || israelTodayIso();
}

export async function httpGet(
  url: string,
  accept = "*/*",
  timeoutMs = 45_000
): Promise<{ status: number; body: Uint8Array; contentType: string }> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const resp = await fetch(url, {
      headers: {
        "User-Agent": USER_AGENT,
        Accept: accept,
        "Accept-Language": "en-US,en;q=0.9,he;q=0.8",
      },
      signal: ctrl.signal,
    });
    const buf = new Uint8Array(await resp.arrayBuffer());
    return {
      status: resp.status,
      body: buf,
      contentType: resp.headers.get("content-type") || "",
    };
  } finally {
    clearTimeout(timer);
  }
}

export function decodeUtf8(bytes: Uint8Array): string {
  return new TextDecoder("utf-8", { fatal: false }).decode(bytes);
}

export function parseIntLoose(value: string | null | undefined): number | null {
  if (value == null) return null;
  const cleaned = value.replace(/,/g, "").replace(/\+/g, "").trim();
  if (!cleaned || cleaned === "=" || cleaned === "-" || cleaned === "NEW" || cleaned === "Re") {
    return null;
  }
  const n = Number.parseInt(cleaned, 10);
  return Number.isFinite(n) ? n : null;
}

export function blobPath(
  source: SourceName,
  chartType: ChartType,
  chartDate: string,
  extension: string
): string {
  return `archives/${source}/${chartType}/${chartDate}/latest.${extension}`;
}

export function sleep(ms: number): Promise<void> {
  return new Promise((r) => setTimeout(r, ms));
}
