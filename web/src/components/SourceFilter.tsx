import { useId } from "react";
import { usePreferences } from "../i18n";
import { CHART_SOURCE_VIEWS, SOURCE_LABEL, type ChartSourceView } from "../lib/sources";
import type { SourceName } from "../types";

interface Props {
  value: ChartSourceView;
  onChange: (view: ChartSourceView) => void;
  sources?: SourceName[];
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

export function SourceFilter({ value, onChange, sources }: Props) {
  const { t } = usePreferences();
  const groupId = useId();
  const available = new Set<SourceName>(sources ?? ["apple", "shazam", "kworb"]);
  const views = CHART_SOURCE_VIEWS.filter((v) => v === "combined" || available.has(v));

  return (
    <div className="source-filter" role="group" aria-labelledby={groupId}>
      <span id={groupId} className="source-filter-label">
        {t("sourceFilter")}
      </span>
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
