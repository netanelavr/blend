import { usePreferences } from "../i18n";
import type { DominantArtist } from "../types";

interface Props {
  artists: DominantArtist[];
}

export function DominantArtists({ artists }: Props) {
  const { t } = usePreferences();
  if (!artists.length) {
    return (
      <section className="dominant-section">
        <h3 className="section-title">{t("dominantArtists")}</h3>
        <p className="dominant-empty">{t("noDominantArtists")}</p>
      </section>
    );
  }
  return (
    <section className="dominant-section">
      <h3 className="section-title">{t("dominantArtists")}</h3>
      <div className="dominant-row" role="list">
        {artists.map((a) => (
          <span key={a.artist} className="dominant-chip" role="listitem" lang="he" dir="auto">
            <span className="dominant-name">{a.artist}</span>
            <span className="dominant-meta">×{a.song_count} · #{a.best_rank}</span>
          </span>
        ))}
      </div>
    </section>
  );
}
