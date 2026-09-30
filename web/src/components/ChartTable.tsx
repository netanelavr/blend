import { usePreferences } from "../i18n";
import { heLangProps } from "../lib/text";
import type { ChartRow } from "../types";
import { Movement } from "./Movement";
import { SourceBadges } from "./SourceBadges";
import { Sparkline } from "./Sparkline";

interface Props {
  rows: ChartRow[];
  onOpen: (songId: string) => void;
  limit?: number;
  highlightSongId?: string | null;
}

function formatVelocity(v: number | null): string {
  if (v == null) return "—";
  const sign = v > 0 ? "+" : "";
  return `${sign}${v.toFixed(1)}`;
}

export function ChartTable({ rows, onOpen, limit = 50, highlightSongId = null }: Props) {
  const { t } = usePreferences();
  const slice = rows.slice(0, limit);
  return (
    <section className="chart-section editorial-module" aria-labelledby="chart-title">
      <header className="module-head">
        <p className="section-eyebrow">{t("top50")}</p>
        <h2 id="chart-title" className="module-title">
          {t("blendedChart")} — {t("top")} {Math.min(limit, rows.length)}
        </h2>
      </header>
      <div className="chart-scroll">
        <div className="chart-table" role="table" aria-label={t("blendedChart")}>
          <div className="chart-head" role="row">
            <span role="columnheader">#</span>
            <span role="columnheader">{t("move")}</span>
            <span role="columnheader" className="col-song">
              {t("song")}
            </span>
            <span role="columnheader" className="col-metrics">
              {t("metrics")}
            </span>
            <span role="columnheader" className="col-spark">
              {t("weeks12")}
            </span>
            <span role="columnheader" className="col-weeks">
              {t("wks")}
            </span>
          </div>
          {slice.map((row) => {
            const highlighted = highlightSongId === row.song_id;
            return (
              <button
                type="button"
                key={row.song_id}
                className={`chart-row${highlighted ? " is-highlighted" : ""}`}
                role="row"
                data-song-id={row.song_id}
                aria-current={highlighted ? "true" : undefined}
                onClick={() => onOpen(row.song_id)}
              >
                <span className="col-rank mono" role="cell">
                  {row.rank}
                </span>
                <span className="col-mov" role="cell">
                  <Movement movement={row.movement} isNew={row.is_new} isReentry={row.is_reentry} />
                </span>
                <span className="col-song" role="cell">
                  <span className="song-title bidi-ellipsis" {...heLangProps(row.title)}>
                    {row.title}
                  </span>
                  <span className="song-artist bidi-ellipsis" {...heLangProps(row.artist)}>
                    {row.artist}
                  </span>
                  <span className="song-meta-row">
                    <SourceBadges present={row.sources_present} ranks={row.source_ranks} compact />
                    <span className="song-peak mono">
                      {t("peak")} #{row.peak_rank}
                    </span>
                  </span>
                </span>
                <span className="col-metrics" role="cell">
                  <span className="metric-line" title={t("velocityHint")}>
                    <span className="metric-k">{t("velocity")}</span>
                    <span className={`metric-v mono${(row.rise_velocity ?? 0) > 0 ? " metric-up" : ""}`}>
                      {formatVelocity(row.rise_velocity)}
                    </span>
                  </span>
                  <span className="metric-line" title={t("gapHint")}>
                    <span className="metric-k">A↔S</span>
                    <span className="metric-v mono">
                      {row.apple_shazam_gap == null
                        ? "—"
                        : `${row.apple_shazam_gap > 0 ? "+" : ""}${row.apple_shazam_gap}`}
                    </span>
                  </span>
                </span>
                <span className="col-spark" role="cell">
                  <Sparkline history={row.rank_history} width={64} height={18} />
                </span>
                <span className="col-weeks mono" role="cell">
                  {row.weeks_on_chart}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
