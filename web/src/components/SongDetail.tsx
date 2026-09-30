import { usePreferences } from "../i18n";
import { heLangProps } from "../lib/text";
import type { ChartRow, SongIndexEntry } from "../types";
import { ClimbTimeline, weekLabelsFromSong } from "./ClimbTimeline";
import { FixturesBanner } from "./FixturesBanner";
import { SourceBadges } from "./SourceBadges";

interface Props {
  song: SongIndexEntry;
  chartRow?: ChartRow;
  onBack: () => void;
  isWeeklyClimber?: boolean;
}

export function SongDetail({ song, chartRow, onBack, isWeeklyClimber = false }: Props) {
  const { t, locale } = usePreferences();
  const velocity = chartRow?.rise_velocity;
  const gap = chartRow?.apple_shazam_gap;
  const labels = weekLabelsFromSong(song, song.rank_history.length);
  const backArrow = locale === "he" ? "→" : "←";

  return (
    <section className="detail" id="song-detail" tabIndex={-1} aria-labelledby="song-detail-title">
      <FixturesBanner compact />
      <button type="button" className="back-btn" onClick={onBack}>
        {backArrow} {t("backToChart")}
      </button>
      <p className="detail-kicker">
        {isWeeklyClimber ? (
          <span className="detail-climber-badge">{t("thisWeeksClimber")}</span>
        ) : (
          t("songCard")
        )}
        {song._synthetic ? <> · {t("syntheticData")}</> : null}
      </p>
      <h2 className="detail-title bidi-ellipsis" id="song-detail-title" {...heLangProps(song.title)}>
        {song.title}
      </h2>
      <p className="detail-artist bidi-ellipsis" {...heLangProps(song.artist)}>
        {song.artist}
      </p>

      {chartRow && (
        <div className="detail-badges">
          <SourceBadges present={chartRow.sources_present} ranks={chartRow.source_ranks} />
          {chartRow.is_new && <span className="pill pill-new">{t("new")}</span>}
          {chartRow.is_reentry && <span className="pill pill-reentry">{t("reentry")}</span>}
        </div>
      )}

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
          <div className="stat-val mono">{song.weeks_on_chart}</div>
          <div className="stat-label">{t("weeksPlural")}</div>
        </div>
        <div>
          <div className="stat-val mono">
            {velocity == null ? "—" : `${velocity > 0 ? "+" : ""}${velocity.toFixed(1)}`}
          </div>
          <div className="stat-label">{t("velocity")}</div>
        </div>
        <div>
          <div className="stat-val mono">{gap == null ? "—" : `${gap > 0 ? "+" : ""}${gap}`}</div>
          <div className="stat-label">{t("appleShazamGap")}</div>
        </div>
        <div>
          <div className="stat-val mono">{chartRow?.source_overlap ?? "—"}/3</div>
          <div className="stat-label">{t("overlap")}</div>
        </div>
      </div>

      <div className="detail-climb-wrap story-ground">
        <ClimbTimeline
          history={song.rank_history}
          weekLabels={labels}
          peakRank={song.peak_rank}
          currentRank={song.latest_rank}
          sourceRanks={chartRow?.source_ranks}
          width={640}
          height={180}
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
