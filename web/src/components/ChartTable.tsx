import type { ChartRow } from "../types";
import { Movement } from "./Movement";
import { Sparkline } from "./Sparkline";

interface Props {
  rows: ChartRow[];
  onOpen: (songId: string) => void;
  limit?: number;
}

export function ChartTable({ rows, onOpen, limit = 50 }: Props) {
  const slice = rows.slice(0, limit);
  return (
    <section className="chart-section">
      <h3 className="section-title">
        Blended chart — Top {Math.min(limit, rows.length)}
      </h3>
      <div className="chart-table" role="table" aria-label="Blended chart">
        <div className="chart-head" role="row">
          <span role="columnheader">#</span>
          <span role="columnheader">Move</span>
          <span role="columnheader" className="col-song">
            Song
          </span>
          <span role="columnheader" className="col-spark">
            12 weeks
          </span>
          <span role="columnheader" className="col-weeks">
            Wks
          </span>
        </div>
        {slice.map((row) => (
          <button
            type="button"
            key={row.song_id}
            className="chart-row"
            role="row"
            onClick={() => onOpen(row.song_id)}
          >
            <span className="col-rank" role="cell">
              {row.rank}
            </span>
            <span className="col-mov" role="cell">
              <Movement movement={row.movement} isNew={row.is_new} />
            </span>
            <span className="col-song" role="cell">
              <span className="song-title" lang="he" dir="auto">
                {row.title}
              </span>
              <span className="song-artist" lang="he" dir="auto">
                {row.artist}
              </span>
            </span>
            <span className="col-spark" role="cell">
              <Sparkline history={row.rank_history} />
            </span>
            <span className="col-weeks" role="cell">
              {row.weeks_on_chart}
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
