import { formatChartDate, usePreferences } from "../i18n";

interface Props {
  weekNumber: number;
  year: number;
  chartDate: string;
  onHome: () => void;
}

export function Header({ weekNumber, year, chartDate, onHome }: Props) {
  const { locale, theme, toggleLocale, toggleTheme, t } = usePreferences();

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
      <p className="subheader">
        {t("blendedChart")} · {t("week")} {weekNumber}, {year} · {formatChartDate(chartDate, locale)}
      </p>
      <div className="badge-row">
        <span className="badge-weekly">{t("weeklyChart")}</span>
      </div>
    </header>
  );
}
