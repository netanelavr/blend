import { useMemo, useState } from "react";
import { searchSongs } from "../data/source";

interface Props {
  onOpen: (songId: string) => void;
}

export function Search({ onOpen }: Props) {
  const [q, setQ] = useState("");
  const results = useMemo(() => searchSongs(q), [q]);

  return (
    <section className="search-section">
      <label className="search-label" htmlFor="song-search">
        Search all history
      </label>
      <input
        id="song-search"
        className="search-input"
        type="search"
        placeholder="Song or artist…"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        autoComplete="off"
      />
      {q.trim() && (
        <ul className="search-results">
          {results.length === 0 && (
            <li className="search-empty">No songs found</li>
          )}
          {results.map((s) => (
            <li key={s.song_id}>
              <button
                type="button"
                onClick={() => {
                  onOpen(s.song_id);
                  setQ("");
                }}
              >
                <span className="search-title" lang="he" dir="auto">
                  {s.title}
                </span>
                <span className="search-artist" lang="he" dir="auto">
                  {s.artist}
                </span>
                <span className="search-meta">
                  Peak #{s.peak_rank} · {s.weeks_on_chart} wks
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
