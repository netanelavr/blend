import { listeningCountryName, usePreferences } from "../i18n";
import { MarkBars } from "./MusicMarks";

interface Props {
  weekNumber?: number;
  year?: number;
  chartDate?: string;
  onJumpChart: () => void;
  onJumpSearch: () => void;
}

export function EditorialOpening({ onJumpChart, onJumpSearch }: Props) {
  const { locale, t, country } = usePreferences();
  const name = listeningCountryName(country, locale);

  const headline =
    locale === "he"
      ? t("openingHeadlineHe").replace("{country}", name)
      : t("openingHeadlineEn").replace("{country}", name);

  return (
    <section className="editorial-opening editorial-module">
      <h1 className="opening-headline">
        <span className="opening-headline-text">
          {headline}
          <MarkBars className="opening-mark-inline" />
        </span>
      </h1>

      <p className="opening-meta">
        <span className="mono">{t("blendedChart")}</span>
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
