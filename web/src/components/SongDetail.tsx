import { usePreferences } from "../i18n";
import { formatRiseVelocity, shouldShowRiseVelocity } from "../lib/metrics";
import { climbTrajectory, heLangOnly } from "../lib/text";
import type { ChartRow, SongIndexEntry } from "../types";
import { ClimbTimeline } from "./ClimbTimeline";
import { FixturesBanner } from "./FixturesBanner";
import { SourceBadges } from "./SourceBadges";

interface Props {
  song: SongIndexEntry;
  chartRow?: ChartRow;
  onBack: () => void;
  isWeeklyClimber?: boolean;
  isBiggestDebut?: boolean;
}

function formatSigned(n: number | null | undefined, digits?: number): string {
  if (n == null) return "—";
  const body = digits != null ? n.toFixed(digits) : String(n);
  if (n > 0) return `+${body}`;
  return body; // includes leading minus for negatives
}

export function SongDetail({ song, chartRow, onBack, isWeeklyClimber = false, isBiggestDebut = false }: Props) {
  const { t, locale } = usePreferences();
  const velocity = chartRow?.rise_velocity;
  const gap = chartRow?.apple_shazam_gap;
  const traj = climbTrajectory({
    appearances: song.appearances,
    rank_history: song.rank_history,
    weeks_on_chart: song.weeks_on_chart,
  });
  const backArrow = locale === "he" ? "→" : "←";
  const weeks = traj.weeks;
  const weeksWord = weeks === 1 ? t("weekSingular") : t("weeksPlural");
  const firstApp = song.appearances[0];
  const move = chartRow?.movement ?? null;
  const placesWord = move === 1 ? t("place") : t("places");

  return (
    <section className="detail" id="song-detail" tabIndex={-1} aria-labelledby="song-detail-title">
      <FixturesBanner compact />
      <button type="button" className="back-btn" onClick={onBack}>
        {backArrow} {t("backToChart")}
      </button>
      <p className="detail-kicker">
        {isWeeklyClimber ? (
          <span className="detail-climber-badge">{t("thisWeeksClimber")}</span>
        ) : isBiggestDebut ? (
          <span className="detail-climber-badge detail-debut-badge">{t("biggestDebut")}</span>
        ) : (
          t("songCard")
        )}
        {song._synthetic ? <> · {t("syntheticData")}</> : null}
      </p>
      <div className="detail-identity song-identity">
        <h2 className="detail-title bidi-ellipsis" id="song-detail-title" {...heLangOnly(song.title)}>
          {song.title}
        </h2>
        <p className="detail-artist bidi-ellipsis" {...heLangOnly(song.artist)}>
          {song.artist}
        </p>
        {chartRow && (
          <div className="detail-badges">
            <SourceBadges present={chartRow.sources_present} ranks={chartRow.source_ranks} />
            {chartRow.is_new && <span className="pill pill-new">{t("new")}</span>}
            {chartRow.is_reentry && <span className="pill pill-reentry">{t("reentry")}</span>}
          </div>
        )}
        {move != null && move !== 0 ? (
          <p
            className="detail-move hero-move"
            dir={locale === "he" ? "rtl" : "ltr"}
            lang={locale === "he" ? "he" : "en"}
          >
            <span className="hero-move-main">
              {move > 0 ? "▲" : "▼"} <bdi>{Math.abs(move)}</bdi> {placesWord} {t("thisWeek")}
            </span>
            {shouldShowRiseVelocity(velocity, move, chartRow?.rank_history) ? (
              <>
                <span className="hero-move-sep" aria-hidden>
                  {" "}
                  ·{" "}
                </span>
                <span className="hero-move-meta">
                  {t("velocity")} <bdi>{formatRiseVelocity(velocity!, true)}</bdi>
                </span>
              </>
            ) : null}
            <span className="hero-move-sep" aria-hidden>
              {" "}
              ·{" "}
            </span>
            <span className="hero-move-meta">
              {t("peak")} <bdi>#{song.peak_rank}</bdi>
            </span>
            <span className="hero-move-sep" aria-hidden>
              {" "}
              ·{" "}
            </span>
            <span className="hero-move-meta">
              <bdi>{weeks}</bdi> {weeksWord}
            </span>
          </p>
        ) : null}
      </div>

      <div className="detail-stats detail-stats-wide">
        <div>
          <div className="stat-val mono">{song.latest_rank != null ? `#${song.latest_rank}` : "—"}</div>
          <div className="stat-label">{t("current")}</div>
        </div>
        <div>
          <div className="stat-val mono">#{song.peak_rank}</div>
          <div className="stat-label">{t("peak")}</div>
        </div>
        <div>
          <div className="stat-val mono">{weeks}</div>
          <div className="stat-label">{weeksWord}</div>
          {firstApp ? (
            <div className="stat-sub mono" dir="ltr">
              {firstApp.year}-W{String(firstApp.week).padStart(2, "0")}
            </div>
          ) : null}
        </div>
        <div>
          <div className="stat-val mono">
            <bdi>{velocity != null ? formatRiseVelocity(velocity, true) : "—"}</bdi>
          </div>
          <div className="stat-label">{t("velocity")}</div>
        </div>
        <div>
          <div className="stat-val mono">
            <bdi>{formatSigned(gap)}</bdi>
          </div>
          <div className="stat-label">{t("appleShazamGap")}</div>
        </div>
        <div>
          <div className="stat-val mono">{chartRow?.source_overlap ?? "—"}/3</div>
          <div className="stat-label">{t("overlap")}</div>
        </div>
      </div>

      <div className="detail-climb-wrap story-ground">
        <ClimbTimeline
          history={traj.history}
          weekLabels={traj.weekLabels}
          peakRank={song.peak_rank}
          currentRank={song.latest_rank}
          sourceRanks={chartRow?.source_ranks}
          weeksOnChart={weeks}
          width={640}
          height={132}
        />
      </div>

      <h3 className="detail-hist-title">{t("chartAppearances")}</h3>
      <ul className="detail-hist">
        {[...song.appearances].reverse().map((a) => (
          <li key={`${a.year}-W${a.week}`}>
            <span className="mono" dir="ltr">
              {a.year}-W{String(a.week).padStart(2, "0")}
            </span>
            <span className="detail-hist-rank mono">#{a.rank}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
