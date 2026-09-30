import { usePreferences } from "../i18n";
import { heLangOnly } from "../lib/text";
import type { ChartRow } from "../types";

interface LongestProps {
  longRunners: ChartRow[];
  onOpen: (songId: string) => void;
}

/** Quiet editorial strip for longest runs — kept alongside WeekStories (A). */
export function LongestRuns({ longRunners, onOpen }: LongestProps) {
  const { t } = usePreferences();
  return (
    <section className="longest-section editorial-module" aria-labelledby="longest-title">
      <header className="module-head">
        <p className="section-eyebrow">{t("thisWeek")}</p>
        <h2 id="longest-title" className="module-title">
          {t("longestRuns")}
        </h2>
      </header>
      {!longRunners.length ? (
        <p className="side-empty">{t("noLongRunners")}</p>
      ) : (
        <ul className="longest-list">
          {longRunners.map((r) => (
            <li key={r.song_id}>
              <button type="button" className="longest-row" onClick={() => onOpen(r.song_id)}>
                <span className="longest-weeks mono">
                  {r.weeks_on_chart}
                  <span className="longest-weeks-label">
                    {r.weeks_on_chart === 1 ? t("weekSingular") : t("weeksPlural")}
                  </span>
                </span>
                <span className="longest-text">
                  <span className="side-song bidi-ellipsis" {...heLangOnly(r.title)}>
                    {r.title}
                  </span>
                  <span className="side-sub">
                    <span className="longest-artist bidi-ellipsis" {...heLangOnly(r.artist)}>
                      {r.artist}
                    </span>
                    {" · "}
                    {t("peak")} #{r.peak_rank}
                  </span>
                </span>
                <span className="longest-rank mono">#{r.rank}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** @deprecated Prefer WeekStories + LongestRuns; kept for any residual imports. */
export function Sections({
  newcomers,
  droppers,
  longRunners,
  onOpen,
}: {
  newcomers: ChartRow[];
  droppers: ChartRow[];
  longRunners: ChartRow[];
  onOpen: (songId: string) => void;
}) {
  void newcomers;
  void droppers;
  return <LongestRuns longRunners={longRunners} onOpen={onOpen} />;
}
