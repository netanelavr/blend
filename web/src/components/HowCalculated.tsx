import { usePreferences, type Locale } from "../i18n";
import { SOURCE_LABEL } from "../lib/sources";
import type { PageBundle } from "../types";

interface Props {
  bundle: PageBundle;
}

function formatSyncTimestamp(iso: string, locale: Locale): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat(locale === "he" ? "he-IL" : "en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

export function HowCalculated({ bundle }: Props) {
  const { t, locale } = usePreferences();
  const formula = bundle.manifest.blend_formula;
  const weekBlend = bundle.latest_week.blend;
  const chartSize = formula?.chart_size ?? weekBlend.chart_size;
  const penalty = formula?.penalty_rank ?? weekBlend.penalty_rank;
  const topN = weekBlend.top_n;
  const weights = formula?.weights ?? "equal";
  const generatedAt = bundle.manifest.generated_at;
  const sourceNames = (formula?.sources ?? bundle.latest_week.sources)
    .map((s) => SOURCE_LABEL[s])
    .join(" · ");

  return (
    <details className="how-calculated">
      <summary className="how-calculated-summary">{t("howCalculated")}</summary>
      <div className="how-calculated-body">
        <p className="how-calculated-formula mono" dir="ltr">
          {t("howCalculatedFormula")
            .replace("{size}", String(chartSize))
            .replace("{penalty}", String(penalty))
            .replace("{top}", String(topN))}
        </p>
        <p className="how-calculated-weights">
          {t("howCalculatedWeights").replace("{weights}", weights === "equal" ? t("equalWeight") : weights)}
        </p>
        <p className="how-calculated-sources">
          {t("sources")}: {sourceNames}
        </p>
        <p className="how-calculated-via">{t("sourcesVia")}</p>
        {generatedAt ? (
          <p className="how-calculated-sync mono" dir="ltr">
            {t("lastSync")}: {formatSyncTimestamp(generatedAt, locale)}
          </p>
        ) : (
          <p className="how-calculated-sync muted">{t("lastSyncUnknown")}</p>
        )}
      </div>
    </details>
  );
}
