import { useMemo, useState } from "react";
import { searchSongs } from "../data/source";
import type { PageBundle } from "../types";

interface Props {
  bundle: PageBundle;
  onOpen: (songId: string) => void;
}

export function Search({ bundle, onOpen }: Props) {
  const [q, setQ] = useState("");
  const results = useMemo(() => searchSongs(q, bundle), [q, bundle]);

  return (
    <section className="search-section">
      <label className="search-label" htmlFor="song-search">
        חיפוש בכל ההיסטוריה
      </label>
      <input
        id="song-search"
        className="search-input"
        type="search"
        placeholder="שם שיר או אמן…"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        autoComplete="off"
      />
      {q.trim() && (
        <ul className="search-results">
          {results.length === 0 && (
            <li className="search-empty">לא נמצאו שירים</li>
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
                <span className="search-title">{s.title}</span>
                <span className="search-artist">{s.artist}</span>
                <span className="search-meta">
                  שיא #{s.peak_rank} · {s.weeks_on_chart} שב׳
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
