import { usePreferences } from "../i18n";
import { chartRowsForView, SOURCE_LABEL, type ChartSourceView } from "../lib/sources";
import { heLangOnly } from "../lib/text";
import type { ChartRow, PageBundle, SourceName } from "../types";
import { HowCalculated } from "./HowCalculated";
import { Movement } from "./Movement";
import { SourceBadges } from "./SourceBadges";
import { SourceFilter } from "./SourceFilter";
import { Sparkline } from "./Sparkline";

interface Props {
  rows: ChartRow[];
  onOpen: (songId: string) => void;
  limit?: number;
  highlightSongId?: string | null;
  sourceView: ChartSourceView;
  onSourceViewChange: (view: ChartSourceView) => void;
  bundle: PageBundle;
}

function chartTitle(
  view: ChartSourceView,
  t: (key: "blendedChart" | "sourceChartTitle") => string
): string {
  if (view === "combined") return t("blendedChart");
  return t("sourceChartTitle").replace("{source}", SOURCE_LABEL[view]);
}

export function ChartTable({
  rows,
  onOpen,
  limit = 50,
  highlightSongId = null,
  sourceView,
  onSourceViewChange,
  bundle,
}: Props) {
  const { t } = usePreferences();
  const viewed = chartRowsForView(rows, sourceView);
  const slice = viewed.slice(0, limit);
  const title = chartTitle(sourceView, t);
  const sources = (bundle.latest_week.sources ?? ["apple", "shazam", "kworb"]) as SourceName[];
  const singleSource = sourceView !== "combined";

  return (
    <section className="chart-section editorial-module" aria-labelledby="chart-title">
      <header className="module-head chart-module-head">
        <p className="section-eyebrow">{t("top50")}</p>
        <h2 id="chart-title" className="module-title">
          {viewed.length > 0
            ? `${title} — ${t("top")} ${Math.min(limit, viewed.length)}`
            : title}
        </h2>
        <div className="chart-trust-bar">
          <p className="source-filter-label" id="chart-source-filter-label">
            {t("sourceFilter")}
          </p>
          <div className="chart-trust-controls">
            <SourceFilter
              value={sourceView}
              onChange={onSourceViewChange}
              sources={sources}
              labelledBy="chart-source-filter-label"
            />
            <HowCalculated bundle={bundle} />
          </div>
        </div>
        {singleSource ? (
          <p className="chart-view-note" role="note">
            {t("sourceViewNote")}
          </p>
        ) : null}
      </header>
      {slice.length === 0 ? (
        <div className="empty-state chart-empty" role="status">
          <p className="empty-title">{t("sourceViewEmpty")}</p>
          <p className="empty-body">{t("sourceViewEmptyBody")}</p>
          <button
            type="button"
            className="btn-pill btn-primary empty-cta"
            onClick={() => onSourceViewChange("combined")}
          >
            {t("sourceViewCombined")}
          </button>
        </div>
      ) : (
      <div className="chart-scroll">
        <div className="chart-table" role="table" aria-label={title}>
          <div className="chart-head" role="row">
            <span role="columnheader">#</span>
            <span role="columnheader">{t("move")}</span>
            <span role="columnheader" className="col-song">
              {t("song")}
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
                  {singleSource ? (
                    <span className="mov mov-flat" title={t("sourceViewMoveHint")}>
                      —
                    </span>
                  ) : (
                    <Movement movement={row.movement} isNew={row.is_new} isReentry={row.is_reentry} />
                  )}
                </span>
                <span className="col-song song-identity" role="cell">
                  <span className="song-title" {...heLangOnly(row.title)}>
                    {row.title}
                  </span>
                  <span className="song-artist" {...heLangOnly(row.artist)}>
                    {row.artist}
                  </span>
                  <span className="song-meta-row">
                    <SourceBadges present={row.sources_present} ranks={row.source_ranks} compact />
                    <span className="song-peak mono">
                      {t("peak")} #{row.peak_rank}
                    </span>
                    <span className="song-weeks-inline mono">
                      {row.weeks_on_chart}{" "}
                      {row.weeks_on_chart === 1 ? t("weekSingular") : t("weeksPlural")}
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
      )}
    </section>
  );
}
