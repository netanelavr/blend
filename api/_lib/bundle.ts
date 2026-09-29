import { readFileSync } from "node:fs";
import { join } from "node:path";
import { hasDatabaseUrl, loadLatestDailyChart } from "./db.js";
import type { SourceName } from "./types.js";

const CHART_SIZE = 100;
const PENALTY_RANK = 101;
const TOP_N = 50;
const SOURCES: SourceName[] = ["spotify", "shazam", "apple"];

export type DataMode = "POSTGRES" | "SYNTHETIC_FIXTURES";

export function fixturesOnly(): boolean {
  const v = (process.env.FIXTURES_ONLY || "").toLowerCase();
  return v === "1" || v === "true" || v === "yes";
}

export function shouldUseFixtures(): boolean {
  if (fixturesOnly()) return true;
  if (!hasDatabaseUrl()) return true;
  return false;
}

function loadFixtureBundle(): unknown {
  const candidates = [
    join(process.cwd(), "fixtures", "page-bundle.json"),
    join(process.cwd(), "..", "fixtures", "page-bundle.json"),
  ];
  for (const p of candidates) {
    try {
      return JSON.parse(readFileSync(p, "utf8"));
    } catch {
      /* try next */
    }
  }
  throw new Error("fixtures/page-bundle.json not found");
}

function blendScore(ranks: Record<SourceName, number | null>): number {
  let sum = 0;
  for (const s of SOURCES) {
    const r = ranks[s];
    sum += (r == null ? PENALTY_RANK : r) / CHART_SIZE;
  }
  return sum / SOURCES.length;
}

/** Build a live page bundle from latest Postgres daily charts (post–Gate 1 path). */
async function buildFromPostgres(): Promise<{ mode: DataMode; bundle: unknown }> {
  const charts = await Promise.all(
    SOURCES.map(async (s) => ({ source: s, data: await loadLatestDailyChart(s) }))
  );
  const missing = charts.filter((c) => !c.data);
  if (missing.length === SOURCES.length) {
    // No synced data yet — fall back to fixtures until Gate 1 lands rows.
    return { mode: "SYNTHETIC_FIXTURES", bundle: loadFixtureBundle() };
  }

  const byKey = new Map<
    string,
    {
      match_key: string;
      title: string;
      artist: string;
      song_id: number;
      ranks: Record<SourceName, number | null>;
    }
  >();

  let chartDate = "";
  for (const { source, data } of charts) {
    if (!data) continue;
    if (!chartDate || data.chart_date > chartDate) chartDate = data.chart_date;
    for (const row of data.rows) {
      let entry = byKey.get(row.match_key);
      if (!entry) {
        entry = {
          match_key: row.match_key,
          title: row.title,
          artist: row.artist,
          song_id: row.song_id,
          ranks: { spotify: null, shazam: null, apple: null },
        };
        byKey.set(row.match_key, entry);
      }
      entry.ranks[source] = row.rank;
      // Prefer non-empty display strings
      if (row.title) entry.title = row.title;
      if (row.artist) entry.artist = row.artist;
    }
  }

  const ranked = [...byKey.values()]
    .map((e) => ({
      ...e,
      blended_score: blendScore(e.ranks),
    }))
    .sort((a, b) => a.blended_score - b.blended_score || a.match_key.localeCompare(b.match_key))
    .slice(0, TOP_N);

  const chart = ranked.map((e, i) => ({
    rank: i + 1,
    song_id: `pg-${e.song_id}`,
    title: e.title,
    artist: e.artist,
    blended_score: e.blended_score,
    source_ranks: e.ranks,
    movement: null,
    is_new: false,
    weeks_on_chart: 1,
    rank_history: [i + 1],
  }));

  const hero = chart[0];
  const bundle = {
    _synthetic: false,
    _label: "postgres-live",
    _data_mode: "POSTGRES",
    manifest: {
      gate: "postgres",
      latest: {
        year: Number(chartDate.slice(0, 4)) || new Date().getFullYear(),
        week: 0,
        chart_date: chartDate,
        hero_song_id: hero?.song_id || "",
      },
      blend_formula: {
        name: "equal_weight_normalized_rank",
        description: "Equal-weight mean of per-source ranks / 100 (absent = 101)",
        chart_size: CHART_SIZE,
        penalty_rank: PENALTY_RANK,
        sources: SOURCES,
        weights: "1/3 each",
      },
    },
    latest_week: {
      _synthetic: false,
      _label: "postgres-live",
      week: 0,
      year: Number(chartDate.slice(0, 4)) || new Date().getFullYear(),
      week_label: chartDate,
      chart_date: chartDate,
      chart_date_display: chartDate,
      sources: SOURCES,
      blend: {
        formula: "equal_weight_normalized_rank",
        chart_size: CHART_SIZE,
        penalty_rank: PENALTY_RANK,
        top_n: TOP_N,
      },
      chart,
    },
    hero: hero || null,
    sections: {
      newcomers: chart.filter((r) => r.is_new).slice(0, 5),
      droppers: [],
      long_runners: [],
    },
    songs_index: chart.map((r) => ({
      song_id: r.song_id,
      title: r.title,
      artist: r.artist,
      weeks_on_chart: r.weeks_on_chart,
      peak_rank: r.rank,
      latest_rank: r.rank,
      rank_history: r.rank_history,
      appearances: [
        {
          year: Number(chartDate.slice(0, 4)) || new Date().getFullYear(),
          week: 0,
          chart_date: chartDate,
          rank: r.rank,
        },
      ],
    })),
  };

  return { mode: "POSTGRES", bundle };
}

export async function loadPageData(): Promise<{ mode: DataMode; bundle: unknown }> {
  if (shouldUseFixtures()) {
    const bundle = loadFixtureBundle();
    return { mode: "SYNTHETIC_FIXTURES", bundle };
  }
  try {
    return await buildFromPostgres();
  } catch (err) {
    console.error("Postgres bundle failed, falling back to fixtures:", err);
    return { mode: "SYNTHETIC_FIXTURES", bundle: loadFixtureBundle() };
  }
}
