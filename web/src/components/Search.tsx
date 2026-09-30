import { useMemo, useState } from "react";
import { usePreferences } from "../i18n";
import { searchSongs } from "../data/source";
import { heLangOnly } from "../lib/text";

interface Props {
  onOpen: (songId: string) => void;
}

export function Search({ onOpen }: Props) {
  const { t, country } = usePreferences();
  const [q, setQ] = useState("");
  const trimmed = q.trim();
  const results = useMemo(() => searchSongs(country, trimmed), [country, trimmed]);

  return (
    <section className="search-section">
      <label className="search-label" htmlFor="song-search">{t("searchHistory")}</label>
      <input
        id="song-search"
        className="search-input"
        type="search"
        placeholder={t("songOrArtist")}
        value={q}
        onChange={(e) => setQ(e.target.value)}
        autoComplete="off"
        aria-controls={trimmed && results.length > 0 ? "search-results" : undefined}
      />
      {trimmed && results.length === 0 ? (
        <div className="search-empty" role="status">
          <span className="search-empty-title">
            {t("noSongsFoundFor").replace("{query}", trimmed)}
          </span>
          <span className="search-empty-body">{t("noSongsFoundHint")}</span>
          <button type="button" className="search-clear" onClick={() => setQ("")}>
            {t("clearSearch")}
          </button>
        </div>
      ) : null}
      {trimmed && results.length > 0 ? (
        <ul id="search-results" className="search-results" role="listbox" aria-label={t("searchHistory")}>
          {results.map((s) => (
            <li key={s.song_id} role="option">
              <button
                type="button"
                onClick={() => {
                  onOpen(s.song_id);
                  setQ("");
                }}
              >
                <span className="search-identity">
                  <span className="search-title bidi-ellipsis" {...heLangOnly(s.title)}>
                    {s.title}
                  </span>
                  <span className="search-artist bidi-ellipsis" {...heLangOnly(s.artist)}>
                    {s.artist}
                  </span>
                </span>
                <span className="search-meta">
                  {t("peak")} #{s.peak_rank} · {s.weeks_on_chart}{" "}
                  {s.weeks_on_chart === 1 ? t("weekSingular") : t("weeksPlural")}
                </span>
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
