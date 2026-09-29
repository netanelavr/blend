import {
  APPLE_MARKETINGTOOLS_ALT,
  APPLE_MOST_PLAYED_URL,
  ITUNES_TOPSONGS_URL,
  decodeUtf8,
  httpGet,
  resolveChartDate,
  sleep,
} from "../http.js";
import type { ChartRow, FetchResult } from "../types.js";

function rowsFromMarketingTools(data: Record<string, unknown>): ChartRow[] {
  const feed = (data.feed || {}) as Record<string, unknown>;
  const results = (feed.results || []) as Record<string, unknown>[];
  return results.map((item, i) => ({
    rank: i + 1,
    artist: String(item.artistName || "").trim(),
    title: String(item.name || "").trim(),
    external_id: item.id != null ? String(item.id) : null,
    extra: {
      url: item.url,
      genres: Array.isArray(item.genres)
        ? (item.genres as { name?: string }[])
            .map((g) => g.name)
            .filter(Boolean)
        : [],
      releaseDate: item.releaseDate,
      via: "apple_marketingtools_rss",
    },
  }));
}

function rowsFromItunes(data: Record<string, unknown>): ChartRow[] {
  const feed = (data.feed || {}) as Record<string, unknown>;
  let entries = feed.entry as Record<string, unknown> | Record<string, unknown>[] | undefined;
  if (!entries) return [];
  if (!Array.isArray(entries)) entries = [entries];
  return entries.map((item, i) => {
    const title = String(
      ((item["im:name"] as Record<string, unknown>) || {}).label || ""
    ).trim();
    const artist = String(
      ((item["im:artist"] as Record<string, unknown>) || {}).label || ""
    ).trim();
    let ext: string | null = null;
    const idBlock = item.id as Record<string, unknown> | undefined;
    if (idBlock && typeof idBlock === "object") {
      const attrs = (idBlock.attributes || {}) as Record<string, unknown>;
      if (attrs["im:id"] != null) ext = String(attrs["im:id"]);
    }
    return {
      rank: i + 1,
      artist,
      title,
      external_id: ext,
      extra: { via: "itunes_topsongs_rss" },
    };
  });
}

export async function fetchAppleDaily(
  chartDateOverride?: string | null
): Promise<FetchResult> {
  const chart_date = resolveChartDate(chartDateOverride);
  const errors: string[] = [];
  const urls = [APPLE_MOST_PLAYED_URL, APPLE_MARKETINGTOOLS_ALT];

  for (const url of urls) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const resp = await httpGet(url, "application/json");
        if (resp.status === 200 && resp.body.length && resp.body[0] === 0x7b) {
          const data = JSON.parse(decodeUtf8(resp.body)) as Record<string, unknown>;
          const rows = rowsFromMarketingTools(data);
          if (rows.length) {
            return {
              source: "apple",
              chart_type: "daily",
              chart_date,
              http_status: resp.status,
              raw_bytes: resp.body,
              raw_content_type: resp.contentType,
              rows,
              source_detail: "apple_marketingtools_rss",
            };
          }
        }
        errors.push(`${url} attempt ${attempt}: HTTP ${resp.status}`);
      } catch (err) {
        errors.push(`${url} attempt ${attempt}: ${String(err)}`);
      }
      await sleep(1500 * attempt);
    }
  }

  try {
    const resp = await httpGet(ITUNES_TOPSONGS_URL, "application/json");
    if (resp.status !== 200) {
      return {
        source: "apple",
        chart_type: "daily",
        chart_date,
        http_status: resp.status,
        raw_bytes: resp.body,
        raw_content_type: resp.contentType,
        rows: [],
        source_detail: "itunes_topsongs_rss",
        error: [...errors, `itunes HTTP ${resp.status}`].join("; "),
      };
    }
    const data = JSON.parse(decodeUtf8(resp.body)) as Record<string, unknown>;
    const rows = rowsFromItunes(data);
    return {
      source: "apple",
      chart_type: "daily",
      chart_date,
      http_status: resp.status,
      raw_bytes: resp.body,
      raw_content_type: resp.contentType,
      rows,
      source_detail: "itunes_topsongs_rss",
      error: rows.length ? null : [...errors, "itunes empty"].join("; "),
    };
  } catch (err) {
    return {
      source: "apple",
      chart_type: "daily",
      chart_date,
      http_status: 0,
      raw_bytes: new Uint8Array(),
      raw_content_type: "",
      rows: [],
      source_detail: "apple_failed",
      error: [...errors, String(err)].join("; "),
    };
  }
}
