/**
 * DATA SOURCE SWAP POINT
 * -----------------------
 * Live PageBundles exported from data/charts.sqlite → web/src/data/live/{CC}.json
 * (_synthetic: false). Regenerated after sync via:
 *   python -m israel_music_charts export-page --countries IL,US,GB
 * Other picker countries: empty (no bundle) until sync covers them.
 */
import type { CountryCode, PageBundle, SongIndexEntry } from "../types";
import { DEFAULT_COUNTRY } from "../types";
import ilLive from "./live/IL.json";
import usLive from "./live/US.json";
import gbLive from "./live/GB.json";

/** Live SQLite exports for IL, US, GB. */
export const DATA_MODE = "LIVE" as const;

/** Territories that still ship synthetic fixtures (none while LIVE covers fixture demos). */
export const FIXTURE_COUNTRIES: CountryCode[] = [];

const LIVE_BUNDLES: Partial<Record<CountryCode, PageBundle>> = {
  IL: ilLive as PageBundle,
  US: usLive as PageBundle,
  GB: gbLive as PageBundle,
};

const FIXTURE_BUNDLES: Partial<Record<CountryCode, PageBundle>> = {};

for (const [code, bundle] of Object.entries(LIVE_BUNDLES)) {
  if (bundle && bundle._synthetic) {
    throw new Error(`Expected live (non-synthetic) bundle for ${code}`);
  }
}
for (const [code, bundle] of Object.entries(FIXTURE_BUNDLES)) {
  if (bundle && !bundle._synthetic) {
    throw new Error(`Expected synthetic fixture bundle for ${code} (_synthetic: true)`);
  }
}

const BUNDLES: Partial<Record<CountryCode, PageBundle>> = {
  ...FIXTURE_BUNDLES,
  ...LIVE_BUNDLES,
};

export function isSyntheticCountry(country: CountryCode): boolean {
  const bundle = BUNDLES[country];
  return Boolean(bundle?._synthetic);
}

export function hasPageBundle(country: CountryCode): boolean {
  return Boolean(BUNDLES[country]);
}

/** @deprecated Prefer hasPageBundle — kept for call-site compatibility. */
export const hasFixtureBundle = hasPageBundle;

export function loadPageBundle(country: CountryCode = DEFAULT_COUNTRY): PageBundle | null {
  return BUNDLES[country] ?? null;
}

export function getSongById(country: CountryCode, songId: string): SongIndexEntry | undefined {
  const bundle = loadPageBundle(country);
  return bundle?.songs_index.find((s) => s.song_id === songId);
}

export function searchSongs(country: CountryCode, query: string): SongIndexEntry[] {
  const bundle = loadPageBundle(country);
  if (!bundle) return [];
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
