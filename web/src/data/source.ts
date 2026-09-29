/**
 * DATA SOURCE SWAP POINT
 * -----------------------
 * Phase 2 (now): load SYNTHETIC fixtures from /fixtures.
 * After Gate 1: replace `loadPageBundle` to query data/charts.sqlite
 * (or a build-time export from it). Do NOT promote fixtures into data/.
 */
import type { PageBundle, SongIndexEntry } from "../types";
import pageBundle from "../../../fixtures/page-bundle.json";

const bundle = pageBundle as PageBundle;

if (!bundle._synthetic) {
  throw new Error("Expected synthetic fixture bundle (_synthetic: true)");
}

export const DATA_MODE = "SYNTHETIC_FIXTURES" as const;

export function loadPageBundle(): PageBundle {
  return bundle;
}

export function getSongById(songId: string): SongIndexEntry | undefined {
  return bundle.songs_index.find((s) => s.song_id === songId);
}

export function searchSongs(query: string): SongIndexEntry[] {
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
