import { usePreferences } from "../i18n";
import type { ChartRow, SongIndexEntry } from "../types";
import { SourceBadges } from "./SourceBadges";
import { Sparkline } from "./Sparkline";

interface Props {
  song: SongIndexEntry;
  chartRow?: ChartRow;
  onBack: () => void;
}

export function SongDetail({ song, chartRow, onBack }: Props) {
  const { t } = usePreferences();
  const velocity = chartRow?.rise_velocity;
  const gap = chartRow?.apple_shazam_gap;

  return (
    <section className="detail">
      <button type="button" className="back-btn" onClick={onBack}>← {t("backToChart")}</button>
      <p className="detail-kicker">
        {t("songCard")}
        {song._synthetic ? <> · {t("syntheticData")}</> : null}
      </p>
      <h2 className="detail-title" lang="he" dir="auto">{song.title}</h2>
      <p className="detail-artist" lang="he" dir="auto">{song.artist}</p>

      {chartRow && (
        <div className="detail-badges">
          <SourceBadges present={chartRow.sources_present} ranks={chartRow.source_ranks} />
          {chartRow.is_new && <span className="pill pill-new">{t("new")}</span>}
          {chartRow.is_reentry && <span className="pill pill-reentry">{t("reentry")}</span>}
        </div>
      )}

      <div className="detail-stats detail-stats-wide">
        <div><div className="stat-val">{song.latest_rank != null ? `#${song.latest_rank}` : "—"}</div><div className="stat-label">{t("current")}</div></div>
        <div><div className="stat-val">#{song.peak_rank}</div><div className="stat-label">{t("peak")}</div></div>
        <div><div className="stat-val">{song.weeks_on_chart}</div><div className="stat-label">{t("weeksPlural")}</div></div>
        <div>
          <div className="stat-val">
            {velocity == null ? "—" : `${velocity > 0 ? "+" : ""}${velocity.toFixed(1)}`}
          </div>
          <div className="stat-label">{t("velocity")}</div>
        </div>
        <div>
          <div className="stat-val">
            {gap == null ? "—" : `${gap > 0 ? "+" : ""}${gap}`}
          </div>
          <div className="stat-label">{t("appleShazamGap")}</div>
        </div>
        <div>
          <div className="stat-val">{chartRow?.source_overlap ?? "—"}/3</div>
          <div className="stat-label">{t("overlap")}</div>
        </div>
      </div>

      <div className="detail-spark-wrap">
        <p className="detail-spark-label">{t("rankTrajectory")}</p>
        <Sparkline history={song.rank_history} width={320} height={64} forceAccent />
      </div>
      <h3 className="detail-hist-title">{t("chartAppearances")}</h3>
      <ul className="detail-hist">
        {[...song.appearances].reverse().map((a) => (
          <li key={`${a.year}-W${a.week}`}>
            <span>{a.year}-W{String(a.week).padStart(2, "0")}</span>
            <span className="detail-hist-rank">#{a.rank}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
