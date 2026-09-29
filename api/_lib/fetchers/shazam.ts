import { parse } from "node-html-parser";
import {
  SHAZAM_CSV_URL,
  SHAZAM_KWORB_URL,
  decodeUtf8,
  httpGet,
  resolveChartDate,
} from "../http.js";
import { splitArtistTitle } from "../matching.js";
import type { ChartRow, FetchResult } from "../types.js";

function parseOfficialCsv(text: string): ChartRow[] {
  const lines = text.split(/\r?\n/);
  let headerIdx = -1;
  for (let i = 0; i < lines.length; i++) {
    const lower = lines[i].toLowerCase();
    if (
      (lower.includes("rank") && (lower.includes("title") || lower.includes("track"))) ||
      lower.includes("chart position") ||
      lower.includes("position")
    ) {
      headerIdx = i;
      break;
    }
  }
  if (headerIdx < 0) {
    throw new Error(`Could not find CSV header. Head:\n${lines.slice(0, 10).join("\n").slice(0, 400)}`);
  }

  const header = splitCsvLine(lines[headerIdx]).map((h) => h.trim().toLowerCase());
  const rows: ChartRow[] = [];
  for (let i = headerIdx + 1; i < lines.length; i++) {
    if (!lines[i].trim()) continue;
    const cols = splitCsvLine(lines[i]);
    const keyed: Record<string, string> = {};
    header.forEach((h, idx) => {
      keyed[h] = (cols[idx] || "").trim();
    });
    const rankRaw =
      keyed.rank || keyed["chart position"] || keyed.position || keyed.pos || "";
    const title = keyed.title || keyed["track name"] || keyed.song || "";
    const artist = keyed.artist || keyed["artist name"] || "";
    if (!rankRaw || !title) continue;
    const rank = Number.parseInt(rankRaw.replace(/[^\d]/g, ""), 10);
    if (!Number.isFinite(rank)) continue;
    rows.push({
      rank,
      artist,
      title,
      external_id: keyed["song id"] || keyed.id || null,
      extra: { via: "shazam_csv" },
    });
  }
  return rows;
}

function splitCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = "";
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      out.push(cur);
      cur = "";
    } else {
      cur += ch;
    }
  }
  out.push(cur);
  return out;
}

function parseKworbHtml(html: string): ChartRow[] {
  const root = parse(html);
  const table = root.querySelector("table");
  if (!table) throw new Error("No table found on kworb Shazam page");
  const rows: ChartRow[] = [];
  for (const tr of table.querySelectorAll("tr")) {
    const cells = tr.querySelectorAll("td, th").map((c) => c.text.replace(/\s+/g, " ").trim());
    if (!cells.length || !/^\d+$/.test(cells[0])) continue;
    const rank = Number.parseInt(cells[0], 10);
    const combined = cells.length >= 3 ? cells[2] : cells[cells.length - 1];
    const [artist, title] = splitArtistTitle(combined);
    if (!title) continue;
    rows.push({
      rank,
      artist,
      title,
      extra: { via: "kworb", raw: combined },
    });
  }
  return rows;
}

export async function fetchShazamDaily(
  chartDateOverride?: string | null
): Promise<FetchResult> {
  const chart_date = resolveChartDate(chartDateOverride);
  let officialError = "official CSV not attempted";

  try {
    const resp = await httpGet(
      SHAZAM_CSV_URL,
      "text/csv,text/plain,application/octet-stream,*/*"
    );
    const text = decodeUtf8(resp.body);
    const isHtmlBlock =
      resp.status !== 200 ||
      text.includes("405 Not allowed") ||
      text.slice(0, 200).toLowerCase().includes("<html");
    if (!isHtmlBlock) {
      const rows = parseOfficialCsv(text);
      if (rows.length) {
        return {
          source: "shazam",
          chart_type: "daily",
          chart_date,
          http_status: resp.status,
          raw_bytes: resp.body,
          raw_content_type: resp.contentType,
          rows,
          source_detail: "shazam_official_csv",
        };
      }
      officialError = "CSV parsed 0 rows";
    } else {
      officialError = `official CSV HTTP ${resp.status} (blocked/html)`;
    }
  } catch (err) {
    officialError = `official CSV error: ${String(err)}`;
  }

  const resp2 = await httpGet(SHAZAM_KWORB_URL, "text/html");
  if (resp2.status !== 200) {
    return {
      source: "shazam",
      chart_type: "daily",
      chart_date,
      http_status: resp2.status,
      raw_bytes: resp2.body,
      raw_content_type: resp2.contentType,
      rows: [],
      source_detail: "shazam_kworb_fallback",
      error: `${officialError}; kworb HTTP ${resp2.status}`,
    };
  }

  try {
    const rows = parseKworbHtml(decodeUtf8(resp2.body));
    return {
      source: "shazam",
      chart_type: "daily",
      chart_date,
      http_status: resp2.status,
      raw_bytes: resp2.body,
      raw_content_type: resp2.contentType,
      rows,
      source_detail: "shazam_kworb_fallback",
      error: rows.length ? null : `${officialError}; kworb empty`,
    };
  } catch (err) {
    return {
      source: "shazam",
      chart_type: "daily",
      chart_date,
      http_status: resp2.status,
      raw_bytes: resp2.body,
      raw_content_type: resp2.contentType,
      rows: [],
      source_detail: "shazam_kworb_fallback",
      error: `${officialError}; kworb parse error: ${String(err)}`,
    };
  }
}
