import type { ReactNode } from "react";
import { usePreferences } from "../i18n";
import type { ChartRow } from "../types";

interface Props {
  newcomers: ChartRow[];
  droppers: ChartRow[];
  longRunners: ChartRow[];
  onOpen: (songId: string) => void;
}

function Card({ title, children }: { title: string; children: ReactNode }) {
  return <div className="side-card"><h4 className="side-card-title">{title}</h4><ul className="side-list">{children}</ul></div>;
}

export function Sections({ newcomers, droppers, longRunners, onOpen }: Props) {
  const { t } = usePreferences();
  return (
    <section className="side-grid">
      <Card title={t("newOnChart")}>
        {newcomers.map((r) => (
          <li key={r.song_id}>
            <button type="button" onClick={() => onOpen(r.song_id)}>
              <span className="side-dot side-dot-accent" aria-hidden />
              <span className="side-text">
                <span className="side-song" lang="he" dir="auto">{r.title}</span>
                <span className="side-sub">
                  <span lang="he" dir="auto">{r.artist}</span> · #{r.rank} · {r.is_reentry ? t("reentry") : t("new")}
                </span>
              </span>
            </button>
          </li>
        ))}
        {newcomers.length === 0 && <li className="side-empty">{t("noNewcomers")}</li>}
      </Card>
      <Card title={t("falling")}>
        {droppers.map((r) => (
          <li key={r.song_id}>
            <button type="button" onClick={() => onOpen(r.song_id)}>
              <span className="side-dot side-dot-gray" aria-hidden />
              <span className="side-text">
                <span className="side-song" lang="he" dir="auto">{r.title}</span>
                <span className="side-sub">#{r.rank} ▼ {Math.abs(r.movement ?? 0)}</span>
              </span>
            </button>
          </li>
        ))}
        {droppers.length === 0 && <li className="side-empty">{t("noBigDrops")}</li>}
      </Card>
      <Card title={t("longestRuns")}>
        {longRunners.map((r) => (
          <li key={r.song_id}>
            <button type="button" onClick={() => onOpen(r.song_id)}>
              <span className="side-dot side-dot-accent" aria-hidden />
              <span className="side-text">
                <span className="side-song" lang="he" dir="auto">{r.title}</span>
                <span className="side-sub">
                  {r.weeks_on_chart} {r.weeks_on_chart === 1 ? t("weekSingular") : t("weeksPlural")} · {t("peak")} #{r.peak_rank}
                </span>
              </span>
            </button>
          </li>
        ))}
        {longRunners.length === 0 && <li className="side-empty">{t("noLongRunners")}</li>}
      </Card>
    </section>
  );
}
