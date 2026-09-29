import type { ReactNode } from "react";
import type { ChartRow } from "../types";

interface Props {
  newcomers: ChartRow[];
  droppers: ChartRow[];
  longRunners: ChartRow[];
  onOpen: (songId: string) => void;
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="side-card">
      <h4 className="side-card-title">{title}</h4>
      <ul className="side-list">{children}</ul>
    </div>
  );
}

export function Sections({ newcomers, droppers, longRunners, onOpen }: Props) {
  return (
    <section className="side-grid">
      <Card title="חדשים במצעד">
        {newcomers.map((r) => (
          <li key={r.song_id}>
            <button type="button" onClick={() => onOpen(r.song_id)}>
              <span className="side-dot side-dot-lime" aria-hidden />
              <span className="side-text">
                <span className="side-song">{r.title}</span>
                <span className="side-sub">
                  {r.artist} · #{r.rank} · חדש
                </span>
              </span>
            </button>
          </li>
        ))}
        {newcomers.length === 0 && (
          <li className="side-empty">אין חדשים השבוע</li>
        )}
      </Card>

      <Card title="יורדים">
        {droppers.map((r) => (
          <li key={r.song_id}>
            <button type="button" onClick={() => onOpen(r.song_id)}>
              <span className="side-dot side-dot-gray" aria-hidden />
              <span className="side-text">
                <span className="side-song">{r.title}</span>
                <span className="side-sub">
                  #{r.rank} ▼ {Math.abs(r.movement ?? 0)}
                </span>
              </span>
            </button>
          </li>
        ))}
      </Card>

      <Card title="שיאני שהייה">
        {longRunners.map((r) => (
          <li key={r.song_id}>
            <button type="button" onClick={() => onOpen(r.song_id)}>
              <span className="side-dot side-dot-lime" aria-hidden />
              <span className="side-text">
                <span className="side-song">{r.title}</span>
                <span className="side-sub">{r.weeks_on_chart} שבועות</span>
              </span>
            </button>
          </li>
        ))}
      </Card>
    </section>
  );
}
