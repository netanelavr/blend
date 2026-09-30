/**
 * DATA SOURCE SWAP POINT
 * -----------------------
 * IL: live PageBundle exported from data/charts.sqlite → web/src/data/live/IL.json
 *     (_synthetic: false). Regenerated after sync via:
 *       python -m israel_music_charts export-page --country IL
 * US / GB: synthetic fixtures under fixtures/countries/{CODE}/ until real sync.
 * Other picker countries: empty (no bundle).
 */
import type { CountryCode, PageBundle, SongIndexEntry } from "../types";
import { DEFAULT_COUNTRY } from "../types";
import ilLive from "./live/IL.json";
import usBundle from "../../../fixtures/countries/US/page-bundle.json";
import gbBundle from "../../../fixtures/countries/GB/page-bundle.json";

/** Mixed: IL live from SQLite export; US/GB still synthetic fixtures. */
export const DATA_MODE = "LIVE_IL" as const;

/** True only for territories that still ship synthetic fixtures (not IL). */
export const FIXTURE_COUNTRIES: CountryCode[] = ["US", "GB"];

const LIVE_BUNDLES: Partial<Record<CountryCode, PageBundle>> = {
  IL: ilLive as PageBundle,
};

const FIXTURE_BUNDLES: Partial<Record<CountryCode, PageBundle>> = {
  US: usBundle as PageBundle,
  GB: gbBundle as PageBundle,
};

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
