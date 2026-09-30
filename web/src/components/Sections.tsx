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
      <Card title="New on the chart">
        {newcomers.map((r) => (
          <li key={r.song_id}>
            <button type="button" onClick={() => onOpen(r.song_id)}>
              <span className="side-dot side-dot-accent" aria-hidden />
              <span className="side-text">
                <span className="side-song" lang="he" dir="auto">
                  {r.title}
                </span>
                <span className="side-sub">
                  <span lang="he" dir="auto">
                    {r.artist}
                  </span>{" "}
                  · #{r.rank} · New
                </span>
              </span>
            </button>
          </li>
        ))}
        {newcomers.length === 0 && (
          <li className="side-empty">No newcomers this week</li>
        )}
      </Card>

      <Card title="Falling">
        {droppers.map((r) => (
          <li key={r.song_id}>
            <button type="button" onClick={() => onOpen(r.song_id)}>
              <span className="side-dot side-dot-gray" aria-hidden />
              <span className="side-text">
                <span className="side-song" lang="he" dir="auto">
                  {r.title}
                </span>
                <span className="side-sub">
                  #{r.rank} ▼ {Math.abs(r.movement ?? 0)}
                </span>
              </span>
            </button>
          </li>
        ))}
        {droppers.length === 0 && (
          <li className="side-empty">No big drops this week</li>
        )}
      </Card>

      <Card title="Longest runs">
        {longRunners.map((r) => (
          <li key={r.song_id}>
            <button type="button" onClick={() => onOpen(r.song_id)}>
              <span className="side-dot side-dot-accent" aria-hidden />
              <span className="side-text">
                <span className="side-song" lang="he" dir="auto">
                  {r.title}
                </span>
                <span className="side-sub">
                  {r.weeks_on_chart} {r.weeks_on_chart === 1 ? "week" : "weeks"}
                </span>
              </span>
            </button>
          </li>
        ))}
        {longRunners.length === 0 && (
          <li className="side-empty">No long runners yet</li>
        )}
      </Card>
    </section>
  );
}
