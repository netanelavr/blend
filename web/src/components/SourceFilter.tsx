import { useId } from "react";
import { usePreferences } from "../i18n";
import { CHART_SOURCE_VIEWS, SOURCE_LABEL, type ChartSourceView } from "../lib/sources";
import type { SourceName } from "../types";

interface Props {
  value: ChartSourceView;
  onChange: (view: ChartSourceView) => void;
  sources?: SourceName[];
  labelledBy?: string;
}

function viewLabel(
  view: ChartSourceView,
  t: (key: "sourceViewCombined" | "sourceAppleMusic" | "sourceShazam" | "sourceSpotify") => string
): string {
  if (view === "combined") return t("sourceViewCombined");
  if (view === "apple") return t("sourceAppleMusic");
  if (view === "shazam") return t("sourceShazam");
  return t("sourceSpotify");
}

export function SourceFilter({ value, onChange, sources, labelledBy }: Props) {
  const { t } = usePreferences();
  const fallbackId = useId();
  const groupId = labelledBy ?? fallbackId;
  const available = new Set<SourceName>(sources ?? ["apple", "shazam", "kworb"]);
  const views = CHART_SOURCE_VIEWS.filter((v) => v === "combined" || available.has(v));

  return (
    <div
      className="source-filter"
      role="group"
      aria-labelledby={labelledBy ? groupId : undefined}
      aria-label={labelledBy ? undefined : t("sourceFilter")}
    >
      {!labelledBy ? (
        <span id={fallbackId} className="source-filter-label visually-hidden">
          {t("sourceFilter")}
        </span>
      ) : null}
      <div className="source-filter-track">
        {views.map((view) => {
          const selected = value === view;
          const label = viewLabel(view, t);
          const title = view === "combined" ? label : SOURCE_LABEL[view];
          return (
            <button
              key={view}
              type="button"
              className={`source-filter-btn${selected ? " is-selected" : ""}`}
              aria-pressed={selected}
              title={title}
              onClick={() => onChange(view)}
            >
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
