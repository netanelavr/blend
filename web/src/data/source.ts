/**
 * DATA SOURCE SWAP POINT
 * -----------------------
 * Phase 2 (now): load SYNTHETIC fixtures from /fixtures/countries/{CODE}.
 * Gate: FIXTURES_ONLY. Real network sync is stubbed until Gate 1.
 * After Gate 1: replace `loadPageBundle` to query data/charts.sqlite
 * keyed by territory code. Do NOT promote fixtures into data/.
 */
import type { CountryCode, PageBundle, SongIndexEntry } from "../types";
import { DEFAULT_COUNTRY } from "../types";
import ilBundle from "../../../fixtures/countries/IL/page-bundle.json";
import usBundle from "../../../fixtures/countries/US/page-bundle.json";
import gbBundle from "../../../fixtures/countries/GB/page-bundle.json";

export const DATA_MODE = "SYNTHETIC_FIXTURES" as const;
export const FIXTURES_ONLY = true as const;

/** Territories with full synthetic page bundles under FIXTURES_ONLY. */
export const FIXTURE_COUNTRIES: CountryCode[] = ["IL", "US", "GB"];

const BUNDLES: Partial<Record<CountryCode, PageBundle>> = {
  IL: ilBundle as PageBundle,
  US: usBundle as PageBundle,
  GB: gbBundle as PageBundle,
};

for (const [code, bundle] of Object.entries(BUNDLES)) {
  if (bundle && !bundle._synthetic) {
    throw new Error(`Expected synthetic fixture bundle for ${code} (_synthetic: true)`);
  }
}

export function hasFixtureBundle(country: CountryCode): boolean {
  return Boolean(BUNDLES[country]);
}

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
