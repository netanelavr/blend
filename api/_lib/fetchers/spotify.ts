import { parse } from "node-html-parser";
import {
  SPOTIFY_KWORB_DAILY_URL,
  SPOTIFY_KWORB_WEEKLY_URL,
  decodeUtf8,
  httpGet,
  parseIntLoose,
  resolveChartDate,
} from "../http.js";
import { splitArtistTitle } from "../matching.js";
import type { ChartRow, ChartType, FetchResult } from "../types.js";

function parseKworbSpotify(html: string): ChartRow[] {
  const root = parse(html);
  const table = root.querySelector("table");
  if (!table) throw new Error("No table on kworb Spotify page");

  const firstRow = table.querySelector("tr");
  const headerCells = firstRow
    ? firstRow
        .querySelectorAll("th, td")
        .map((c) => c.text.replace(/\s+/g, " ").trim().toLowerCase())
    : [];

  const colIdx = (...names: string[]): number | null => {
    for (const name of names) {
      for (let i = 0; i < headerCells.length; i++) {
        if (headerCells[i] === name || headerCells[i].startsWith(name)) return i;
      }
    }
    return null;
  };

  const idxArtist = colIdx("artist and title", "artist - title");
  const idxStreams = colIdx("streams");
  const idxPeak = colIdx("pk");
  const idxDays = colIdx("days", "wks");

  const rows: ChartRow[] = [];
  for (const tr of table.querySelectorAll("tr")) {
    const cells = tr.querySelectorAll("td, th").map((c) => c.text.replace(/\s+/g, " ").trim());
    if (!cells.length || !/^\d+$/.test(cells[0])) continue;
    const rank = Number.parseInt(cells[0], 10);
    let combined: string;
    if (idxArtist != null && idxArtist < cells.length) combined = cells[idxArtist];
    else if (cells.length >= 3) combined = cells[2];
    else combined = cells[cells.length - 1];
    const [artist, title] = splitArtistTitle(combined);
    if (!title) continue;

    const streams =
      idxStreams != null && idxStreams < cells.length
        ? parseIntLoose(cells[idxStreams])
        : null;
    const peak =
      idxPeak != null && idxPeak < cells.length ? parseIntLoose(cells[idxPeak]) : null;
    const days =
      idxDays != null && idxDays < cells.length ? parseIntLoose(cells[idxDays]) : null;

    let external_id: string | null = null;
    const link = tr.querySelector("a[href]");
    if (link) {
      const href = link.getAttribute("href") || "";
      const m = href.match(/track\/([a-zA-Z0-9]+)/);
      if (m) external_id = m[1];
    }

    rows.push({
      rank,
      artist,
      title,
      external_id,
      streams,
      peak,
      days_or_weeks: days,
      extra: { raw: combined, via: "kworb" },
    });
  }
  return rows;
}

async function fetchSpotify(
  chartType: ChartType,
  url: string,
  chartDateOverride?: string | null
): Promise<FetchResult> {
  const chart_date = resolveChartDate(chartDateOverride);
  const resp = await httpGet(url, "text/html");
  if (resp.status !== 200) {
    return {
      source: "spotify",
      chart_type: chartType,
      chart_date,
      http_status: resp.status,
      raw_bytes: resp.body,
      raw_content_type: resp.contentType,
      rows: [],
      source_detail: "kworb",
      error: `HTTP ${resp.status}`,
    };
  }
  try {
    const rows = parseKworbSpotify(decodeUtf8(resp.body));
    return {
      source: "spotify",
      chart_type: chartType,
      chart_date,
      http_status: resp.status,
      raw_bytes: resp.body,
      raw_content_type: resp.contentType,
      rows,
      source_detail: "kworb",
      error: rows.length ? null : "empty chart",
    };
  } catch (err) {
    return {
      source: "spotify",
      chart_type: chartType,
      chart_date,
      http_status: resp.status,
      raw_bytes: resp.body,
      raw_content_type: resp.contentType,
      rows: [],
      source_detail: "kworb",
      error: String(err),
    };
  }
}

export function fetchSpotifyDaily(chartDateOverride?: string | null) {
  return fetchSpotify("daily", SPOTIFY_KWORB_DAILY_URL, chartDateOverride);
}

export function fetchSpotifyWeekly(chartDateOverride?: string | null) {
  return fetchSpotify("weekly", SPOTIFY_KWORB_WEEKLY_URL, chartDateOverride);
}
