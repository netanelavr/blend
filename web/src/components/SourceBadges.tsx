import { SOURCE_LABEL, SOURCE_SHORT } from "../lib/sources";
import { SOURCES } from "../lib/blend";
import type { SourceName } from "../types";

interface Props {
  present: SourceName[];
  ranks?: Partial<Record<SourceName, number | null>>;
  compact?: boolean;
}

export function SourceBadges({ present, ranks, compact }: Props) {
  const presentLabels = present.map((s) => SOURCE_LABEL[s]).join(", ") || "none";
  return (
    <span
      className={`source-badges${compact ? " source-badges-compact" : ""}`}
      role="group"
      aria-label={`Sources: ${presentLabels} (${present.length}/3)`}
    >
      {SOURCES.map((s) => {
        const on = present.includes(s);
        const rank = ranks?.[s];
        const label = on
          ? rank != null
            ? `${SOURCE_LABEL[s]} #${rank}`
            : `${SOURCE_LABEL[s]} on chart`
          : `${SOURCE_LABEL[s]} not on chart`;
        return (
          <span
            key={s}
            className={`source-chip${on ? " source-chip-on" : " source-chip-off"}`}
            title={label}
            aria-label={label}
            data-source={s}
          >
            <span aria-hidden="true">{SOURCE_SHORT[s]}</span>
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
