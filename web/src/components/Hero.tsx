import type { ChartRow } from "../types";
import { heLangOnly, weeksOnChartTruth } from "../lib/text";
import { usePreferences } from "../i18n";
import { heroInsight, splitInsight } from "../lib/insights";
import { ClimbTimeline, weekLabelsFromHero } from "./ClimbTimeline";
import { SourceBadges } from "./SourceBadges";

interface Props {
  hero: ChartRow;
  weekNumber: number;
  year: number;
  onOpen: (songId: string) => void;
  /** Visual selected/active state (e.g. after jump-to-row). */
  active?: boolean;
  /** Short hint shown near the badge (show on chart / open detail / back). */
  actionHint?: string;
}

export function Hero({ hero, weekNumber, year, onOpen, active = false, actionHint }: Props) {
  const { locale, t } = usePreferences();
  const insight = heroInsight(hero, locale);
  const parts = splitInsight(insight.text, insight.highlight);
  const move = hero.movement ?? 0;
  const labels = weekLabelsFromHero(hero, weekNumber, year);
  const weeks = weeksOnChartTruth({ weeks_on_chart: hero.weeks_on_chart });

  const open = () => {
    if (hero.song_id) onOpen(hero.song_id);
  };

  const label = actionHint
    ? `${t("thisWeeksClimber")}: ${hero.title}. ${actionHint}`
    : `${t("thisWeeksClimber")}: ${hero.title}`;

  return (
    <section
      className={`hero editorial-module story-ground${active ? " is-active" : ""}`}
      aria-label={label}
      aria-pressed={active || undefined}
    >
      <div className="hero-top">
        <span className="pill pill-primary">{t("thisWeeksClimber")}</span>
        <button type="button" className="hero-open-link" onClick={open}>
          {actionHint ?? t("openSong")}
        </button>
      </div>

      <div className="hero-body">
        <div className="hero-rank-block">
          <div className="hero-rank mono">#{hero.rank}</div>
          <div className="hero-rank-label">{t("onChart")}</div>
        </div>
        <div className="hero-meta song-identity">
          <h2 className="hero-title bidi-ellipsis" {...heLangOnly(hero.title)}>
            {hero.title}
          </h2>
          <p className="hero-artist bidi-ellipsis" {...heLangOnly(hero.artist)}>
            {hero.artist}
          </p>
          <p className="hero-move">
            ▲ <bdi>{move}</bdi> {move === 1 ? t("place") : t("places")} {t("thisWeek")}
            {hero.rise_velocity != null && hero.rise_velocity > 0 ? (
              <span className="hero-velocity">
                {" "}
                · {t("velocity")} <bdi>+{hero.rise_velocity.toFixed(1)}</bdi>
              </span>
            ) : null}
          </p>
          <div className="hero-chips">
            <SourceBadges present={hero.sources_present} ranks={hero.source_ranks} />
            <span className="hero-peak mono">
              {t("peak")} #{hero.peak_rank}
            </span>
            <span className="hero-peak mono">
              {weeks} {weeks === 1 ? t("weekSingular") : t("weeksPlural")}
            </span>
          </div>
        </div>
      </div>

      <ClimbTimeline
        history={hero.rank_history}
        weekLabels={labels}
        peakRank={hero.peak_rank}
        currentRank={hero.rank}
        sourceRanks={hero.source_ranks}
        weeksOnChart={weeks}
        width={640}
        height={168}
      />

      <p className="hero-insight">
        {parts.before}
        {parts.highlight ? <strong>{parts.highlight}</strong> : null}
        {parts.after}
      </p>
    </section>
  );
}
