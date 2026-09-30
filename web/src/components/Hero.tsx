import type { ChartRow } from "../types";
import { heLangProps } from "../lib/text";
import { usePreferences } from "../i18n";
import { heroInsight, splitInsight } from "../lib/insights";
import { SourceBadges } from "./SourceBadges";
import { Sparkline } from "./Sparkline";

interface Props {
  hero: ChartRow;
  onOpen: (songId: string) => void;
}

export function Hero({ hero, onOpen }: Props) {
  const { locale, t } = usePreferences();
  const insight = heroInsight(hero, locale);
  const parts = splitInsight(insight.text, insight.highlight);
  const move = hero.movement ?? 0;

  return (
    <section
      className="hero"
      onClick={() => onOpen(hero.song_id)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && onOpen(hero.song_id)}
    >
      <div className="hero-badge">{t("thisWeeksClimber")}</div>
      <div className="hero-body">
        <div className="hero-rank-block">
          <div className="hero-rank">#{hero.rank}</div>
          <div className="hero-rank-label">{t("onChart")}</div>
        </div>
        <div className="hero-meta">
          <h2 className="hero-title" {...heLangProps(hero.title)}>{hero.title}</h2>
          <p className="hero-artist" {...heLangProps(hero.artist)}>{hero.artist}</p>
          <p className="hero-move">
            ▲ {move} {move === 1 ? t("place") : t("places")} {t("thisWeek")}
            {hero.rise_velocity != null && hero.rise_velocity > 0 ? (
              <span className="hero-velocity"> · {t("velocity")} +{hero.rise_velocity.toFixed(1)}</span>
            ) : null}
          </p>
          <div className="hero-chips">
            <SourceBadges present={hero.sources_present} ranks={hero.source_ranks} />
            <span className="hero-peak">{t("peak")} #{hero.peak_rank}</span>
          </div>
          <Sparkline history={hero.rank_history} width={96} height={32} forceAccent />
        </div>
      </div>
      <p className="hero-insight">
        {parts.before}
        {parts.highlight ? <strong>{parts.highlight}</strong> : null}
        {parts.after}
      </p>
    </section>
  );
}
