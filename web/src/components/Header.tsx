import { formatChartDate, usePreferences } from "../i18n";
import { CountryPicker } from "./CountryPicker";

interface Props {
  weekNumber?: number;
  year?: number;
  chartDate?: string;
  onHome: () => void;
}

export function Header({ weekNumber, year, chartDate, onHome }: Props) {
  const { locale, theme, toggleLocale, toggleTheme, t, countryName, country } = usePreferences();

  return (
    <header className="header">
      <div className="header-topline">
        <button type="button" className="wordmark" onClick={onHome} aria-label={t("productLine")}>
          <span className="wordmark-mark" aria-hidden />
          <span className="wordmark-stack">
            <span className="wordmark-text">Signal</span>
            <span className="wordmark-line">{t("productLine")}</span>
          </span>
        </button>
        <div className="header-controls" aria-label={t("displaySettings")}>
          <button
            type="button"
            className="control-btn"
            onClick={toggleLocale}
            aria-label={locale === "en" ? t("switchToHebrew") : t("switchToEnglish")}
          >
            {locale === "en" ? "עב" : "EN"}
          </button>
          <button
            type="button"
            className="control-btn theme-btn"
            onClick={toggleTheme}
            aria-label={theme === "light" ? t("darkMode") : t("lightMode")}
          >
            <span aria-hidden>{theme === "light" ? "☾" : "☀"}</span>
            <span className="control-label">{theme === "light" ? t("darkMode") : t("lightMode")}</span>
          </button>
        </div>
      </div>
      <div className="header-country-row">
        <CountryPicker />
      </div>
      <p className="subheader">
        {t("blendedChart")}
        {weekNumber != null && year != null && chartDate ? (
          <> · {t("week")} {weekNumber}, {year} · {formatChartDate(chartDate, locale)} · {countryName(country)}</>
        ) : (
          <> · {countryName(country)}</>
        )}
      </p>
      <div className="badge-row">
        <span className="badge-weekly">{t("weeklyChart")}</span>
      </div>
    </header>
  );
}
