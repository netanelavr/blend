import type { ChartRow } from "../types";
import { heLangProps } from "../lib/text";
import { usePreferences } from "../i18n";
import { heroInsight, splitInsight } from "../lib/insights";
import { SourceBadges } from "./SourceBadges";
import { Sparkline } from "./Sparkline";

interface Props {
  hero: ChartRow;
  onOpen: (songId: string) => void;
  /** Visual selected/active state (e.g. after jump-to-row). */
  active?: boolean;
  /** Short hint shown near the badge (show on chart / open detail / back). */
  actionHint?: string;
}

export function Hero({ hero, onOpen, active = false, actionHint }: Props) {
  const { locale, t } = usePreferences();
  const insight = heroInsight(hero, locale);
  const parts = splitInsight(insight.text, insight.highlight);
  const move = hero.movement ?? 0;

  const open = () => {
    if (hero.song_id) onOpen(hero.song_id);
  };

  const label = actionHint
    ? `${t("thisWeeksClimber")}: ${hero.title}. ${actionHint}`
    : `${t("thisWeeksClimber")}: ${hero.title}`;

  return (
    <section
      className={`hero${active ? " is-active" : ""}`}
      role="button"
      tabIndex={0}
      aria-label={label}
      aria-pressed={active || undefined}
      onClick={open}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          open();
        }
      }}
    >
      <div className="hero-badge-row">
        <div className="hero-badge">{t("thisWeeksClimber")}</div>
        {actionHint ? <span className="hero-action-hint">{actionHint}</span> : null}
      </div>
      <div className="hero-body">
        <div className="hero-rank-block">
          <div className="hero-rank">#{hero.rank}</div>
          <div className="hero-rank-label">{t("onChart")}</div>
        </div>
        <div className="hero-meta">
          <h2 className="hero-title bidi-ellipsis" {...heLangProps(hero.title)}>
            {hero.title}
          </h2>
          <p className="hero-artist bidi-ellipsis" {...heLangProps(hero.artist)}>
            {hero.artist}
          </p>
          <p className="hero-move">
            ▲ {move} {move === 1 ? t("place") : t("places")} {t("thisWeek")}
            {hero.rise_velocity != null && hero.rise_velocity > 0 ? (
              <span className="hero-velocity">
                {" "}
                · {t("velocity")} +{hero.rise_velocity.toFixed(1)}
              </span>
            ) : null}
          </p>
          <div className="hero-chips">
            <SourceBadges present={hero.sources_present} ranks={hero.source_ranks} />
            <span className="hero-peak">
              {t("peak")} #{hero.peak_rank}
            </span>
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
