import { formatChartDate, usePreferences } from "../i18n";
import { MarkBars, MarkDisc } from "./MusicMarks";

interface Props {
  weekNumber?: number;
  year?: number;
  chartDate?: string;
  onJumpChart: () => void;
  onJumpSearch: () => void;
}

export function EditorialOpening({
  weekNumber,
  year,
  chartDate,
  onJumpChart,
  onJumpSearch,
}: Props) {
  const { locale, t, country, countryName } = usePreferences();
  const name = countryName(country);

  const headline =
    locale === "he"
      ? t("openingHeadlineHe").replace("{country}", name)
      : t("openingHeadlineEn").replace("{country}", name);

  return (
    <section className="editorial-opening editorial-module">
      <div className="opening-grid-deco" aria-hidden>
        <MarkBars className="opening-mark opening-mark-bars" />
        <MarkDisc className="opening-mark opening-mark-disc" />
      </div>

      <p className="opening-brand">
        <span className="wordmark-mark" aria-hidden />
        <span className="opening-brand-name">Signal</span>
        <span className="opening-brand-line">{t("productLine")}</span>
      </p>

      <h1 className="opening-headline">{headline}</h1>

      <p className="opening-meta">
        <span className="mono">{t("blendedChart")}</span>
        {weekNumber != null && year != null && chartDate ? (
          <>
            <span className="meta-sep" aria-hidden>
              ·
            </span>
            <span className="mono">
              {t("week")} {weekNumber}, {year}
            </span>
            <span className="meta-sep" aria-hidden>
              ·
            </span>
            <span>{formatChartDate(chartDate, locale)}</span>
          </>
        ) : null}
      </p>

      <div className="opening-actions">
        <button type="button" className="btn-pill btn-primary" onClick={onJumpSearch}>
          {t("searchHistory")}
        </button>
        <button type="button" className="btn-pill btn-secondary" onClick={onJumpChart}>
          {t("jumpToTop50")}
        </button>
      </div>
    </section>
  );
}
