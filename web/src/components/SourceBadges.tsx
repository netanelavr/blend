import type { SourceName } from "../types";

const SHORT: Record<SourceName, string> = {
  apple: "A",
  shazam: "S",
  kworb: "Sp",
};

const LABEL: Record<SourceName, string> = {
  apple: "Apple",
  shazam: "Shazam",
  kworb: "Spotify",
};

interface Props {
  present: SourceName[];
  ranks?: Partial<Record<SourceName, number | null>>;
  compact?: boolean;
}

export function SourceBadges({ present, ranks, compact }: Props) {
  const all: SourceName[] = ["apple", "shazam", "kworb"];
  return (
    <span className={`source-badges${compact ? " source-badges-compact" : ""}`} aria-label={`${present.length}/3`}>
      {all.map((s) => {
        const on = present.includes(s);
        const rank = ranks?.[s];
        return (
          <span
            key={s}
            className={`source-chip${on ? " source-chip-on" : " source-chip-off"}`}
            title={on ? `${LABEL[s]}${rank != null ? ` #${rank}` : ""}` : `${LABEL[s]} — absent`}
          >
            {SHORT[s]}
            {!compact && on && rank != null ? <span className="source-chip-rank">{rank}</span> : null}
          </span>
        );
      })}
    </span>
  );
}
