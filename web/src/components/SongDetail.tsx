import type { SongIndexEntry } from "../types";
import { Sparkline } from "./Sparkline";

interface Props {
  song: SongIndexEntry;
  onBack: () => void;
}

export function SongDetail({ song, onBack }: Props) {
  return (
    <section className="detail">
      <button type="button" className="back-btn" onClick={onBack}>
        → חזרה למצעד
      </button>
      <p className="detail-kicker">כרטיס שיר · הדמיה</p>
      <h2 className="detail-title">{song.title}</h2>
      <p className="detail-artist">{song.artist}</p>

      <div className="detail-stats">
        <div>
          <div className="stat-val">
            {song.latest_rank != null ? `#${song.latest_rank}` : "—"}
          </div>
          <div className="stat-label">נוכחי</div>
        </div>
        <div>
          <div className="stat-val">#{song.peak_rank}</div>
          <div className="stat-label">שיא</div>
        </div>
        <div>
          <div className="stat-val">{song.weeks_on_chart}</div>
          <div className="stat-label">שבועות</div>
        </div>
      </div>

      <div className="detail-spark-wrap">
        <p className="detail-spark-label">מסלול דירוג (הדמיה)</p>
        <Sparkline history={song.rank_history} width={320} height={64} forceAccent />
      </div>

      <h3 className="detail-hist-title">הופעות במצעד</h3>
      <ul className="detail-hist">
        {[...song.appearances].reverse().map((a) => (
          <li key={`${a.year}-W${a.week}`}>
            <span>
              {a.year}-W{String(a.week).padStart(2, "0")}
            </span>
            <span className="detail-hist-rank">#{a.rank}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
