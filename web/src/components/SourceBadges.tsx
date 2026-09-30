import type { SourceName } from "../types";

const SHORT: Record<SourceName, string> = {
  apple: "A",
  shazam: "S",
  kworb: "Sp",
};

const LABEL: Record<SourceName, string> = {
  apple: "Apple Music",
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
  const presentLabels = present.map((s) => LABEL[s]).join(", ") || "none";
  return (
    <span
      className={`source-badges${compact ? " source-badges-compact" : ""}`}
      role="group"
      aria-label={`Sources: ${presentLabels} (${present.length}/3)`}
    >
      {all.map((s) => {
        const on = present.includes(s);
        const rank = ranks?.[s];
        const label = on
          ? rank != null
            ? `${LABEL[s]} #${rank}`
            : `${LABEL[s]} on chart`
          : `${LABEL[s]} not on chart`;
        return (
          <span
            key={s}
            className={`source-chip${on ? " source-chip-on" : " source-chip-off"}`}
            title={label}
            aria-label={label}
          >
            <span aria-hidden="true">{SHORT[s]}</span>
            {!compact && on && rank != null ? (
              <span className="source-chip-rank" aria-hidden="true">
                {rank}
              </span>
            ) : null}
          </span>
        );
      })}
    </span>
  );
}
