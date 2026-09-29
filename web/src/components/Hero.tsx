import type { ChartRow } from "../types";
import { heroInsight, splitInsight } from "../lib/insights";
import { Sparkline } from "./Sparkline";

interface Props {
  hero: ChartRow;
  onOpen: (songId: string) => void;
}

export function Hero({ hero, onOpen }: Props) {
  const insight = heroInsight(hero);
  const parts = splitInsight(insight.text, insight.highlight);
  const move = hero.movement ?? 0;

  return (
    <section
      className="hero"
      onClick={() => onOpen(hero.song_id)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => e.key === "Enter" && onOpen(hero.song_id)}
    >
      <div className="hero-badge">▲ מזנק השבוע</div>
      <div className="hero-body">
        <div className="hero-rank-block">
          <div className="hero-rank">#{hero.rank}</div>
          <div className="hero-rank-label">במצעד</div>
        </div>
        <div className="hero-meta">
          <h2 className="hero-title">{hero.title}</h2>
          <p className="hero-artist">{hero.artist}</p>
          <p className="hero-move">▲ {move} מקומות בשבוע</p>
          <Sparkline history={hero.rank_history} width={96} height={32} forceAccent />
        </div>
      </div>
      <p className="hero-insight">
        {parts.before}
        {parts.highlight ? <strong>{parts.highlight}</strong> : null}
        {parts.after}
      </p>
    </section>
  );
}
