import { usePreferences } from "../i18n";
import { SOURCE_LABEL } from "../lib/sources";
import { SOURCES } from "../lib/blend";
import type { SourceName } from "../types";
import { SourceIcon } from "./SourceIcons";

interface Props {
  present: SourceName[];
  ranks?: Partial<Record<SourceName, number | null>>;
  compact?: boolean;
}

export function SourceBadges({ present, ranks, compact }: Props) {
  const { t } = usePreferences();
  const presentLabels = present.map((s) => SOURCE_LABEL[s]).join(", ") || "—";
  const groupLabel = t("sourcesGroup")
    .replace("{list}", presentLabels)
    .replace("{count}", String(present.length));

  return (
    <span
      className={`source-badges${compact ? " source-badges-compact" : ""}`}
      role="group"
      aria-label={groupLabel}
    >
      {SOURCES.map((s) => {
        const on = present.includes(s);
        const rank = ranks?.[s];
        const label = on
          ? rank != null
            ? t("sourceRankLabel")
                .replace("{source}", SOURCE_LABEL[s])
                .replace("{rank}", String(rank))
            : t("sourceOnChart").replace("{source}", SOURCE_LABEL[s])
          : t("sourceNotOnChart").replace("{source}", SOURCE_LABEL[s]);
        return (
          <span
            key={s}
            className={`source-chip${on ? " source-chip-on" : " source-chip-off"}`}
            title={label}
            aria-label={label}
            data-source={s}
          >
            <SourceIcon source={s} className="source-chip-icon" />
            {!compact && on && rank != null ? (
              <span className="source-chip-rank mono" aria-hidden="true">
                {rank}
              </span>
            ) : null}
          </span>
        );
      })}
    </span>
  );
}
