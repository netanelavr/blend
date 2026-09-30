import { usePreferences } from "../i18n";
import { heLangProps } from "../lib/text";
import type { DominantArtist } from "../types";

interface Props {
  artists: DominantArtist[];
}

export function DominantArtists({ artists }: Props) {
  const { t } = usePreferences();
  return (
    <section className="dominant-section">
      <header className="section-head">
        <p className="section-eyebrow">{t("thisWeek")}</p>
        <h3 className="section-title">{t("dominantArtists")}</h3>
      </header>
      {!artists.length ? (
        <p className="dominant-empty">{t("noDominantArtists")}</p>
      ) : (
        <div className="dominant-row" role="list">
          {artists.map((a) => (
            <span key={a.artist} className="dominant-chip" role="listitem">
              <span className="dominant-name bidi-ellipsis" title={a.artist} {...heLangProps(a.artist)}>
                {a.artist}
              </span>
              <span className="dominant-meta" dir="ltr">
                <span>×{a.song_count}</span>
                <span className="dot">·</span>
                <span>#{a.best_rank}</span>
              </span>
            </span>
          ))}
        </div>
      )}
    </section>
  );
}
