/**
 * DATA SOURCE SWAP POINT
 * -----------------------
 * Default (local / preview until Gate 1): SYNTHETIC fixtures from /fixtures.
 * When the page is served from Vercel with DATABASE_URL and FIXTURES_ONLY≠1,
 * `loadPageBundleAsync` hits /api/charts/bundle (Postgres-backed blend).
 *
 * Sync import `loadPageBundle()` stays fixture-based for Vite SPA offline/dev.
 */
import type { PageBundle, SongIndexEntry } from "../types";
import pageBundle from "../../../fixtures/page-bundle.json";

const fixtureBundle = pageBundle as PageBundle;

if (!fixtureBundle._synthetic) {
  throw new Error("Expected synthetic fixture bundle (_synthetic: true)");
}

export type DataMode = "SYNTHETIC_FIXTURES" | "POSTGRES";

/** Build-time / SSR-less default — fixtures until async hydrate. */
export let DATA_MODE: DataMode = "SYNTHETIC_FIXTURES";

const forceFixtures =
  import.meta.env.VITE_FIXTURES_ONLY === "1" ||
  import.meta.env.VITE_FIXTURES_ONLY === "true";

export function loadPageBundle(): PageBundle {
  DATA_MODE = "SYNTHETIC_FIXTURES";
  return fixtureBundle;
}

/**
 * Prefer live API when not forced to fixtures.
 * Falls back to synthetic bundle on any failure (local Vite without API, cold preview).
 */
export async function loadPageBundleAsync(): Promise<PageBundle> {
  if (forceFixtures) {
    return loadPageBundle();
  }
  try {
    const resp = await fetch("/api/charts/bundle", {
      headers: { Accept: "application/json" },
    });
    if (!resp.ok) throw new Error(`bundle HTTP ${resp.status}`);
    const payload = (await resp.json()) as {
      mode: DataMode;
      bundle: PageBundle;
    };
    if (!payload?.bundle) throw new Error("empty bundle payload");
    DATA_MODE = payload.mode;
    return payload.bundle;
  } catch {
    return loadPageBundle();
  }
}

export function getSongById(
  songId: string,
  bundle: PageBundle = fixtureBundle
): SongIndexEntry | undefined {
  return bundle.songs_index.find((s) => s.song_id === songId);
}

export function searchSongs(
  query: string,
  bundle: PageBundle = fixtureBundle
): SongIndexEntry[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  return bundle.songs_index
    .filter(
      (s) =>
        s.title.toLowerCase().includes(q) ||
        s.artist.toLowerCase().includes(q) ||
        s.song_id.toLowerCase().includes(q)
    )
    .slice(0, 20);
}
