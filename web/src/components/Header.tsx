import { formatChartDate, usePreferences } from "../i18n";
import { CountryPicker } from "./CountryPicker";
import { ShareButton } from "./ShareButton";

interface Props {
  weekNumber?: number;
  year?: number;
  chartDate?: string;
  onHome: () => void;
  shareSongTitle?: string;
  shareSongArtist?: string;
}

export function Header({
  weekNumber,
  year,
  chartDate,
  onHome,
  shareSongTitle,
  shareSongArtist,
}: Props) {
  const { locale, theme, toggleLocale, toggleTheme, t, countryName, country } = usePreferences();

  return (
    <header className="header">
      <div className="header-topline">
        <button type="button" className="wordmark" onClick={onHome} aria-label={`Blend — ${t("productLine")}`}>
          <span className="wordmark-mark" aria-hidden />
          <span className="wordmark-stack">
            <span className="wordmark-text">Blend</span>
            <span className="wordmark-line">{t("productLine")}</span>
          </span>
        </button>
        <div className="header-controls" aria-label={t("displaySettings")}>
          <ShareButton songTitle={shareSongTitle} songArtist={shareSongArtist} />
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
        <p className="header-week-meta">
          {weekNumber != null && year != null && chartDate ? (
            <>
              <span className="mono">
                {t("week")} {weekNumber}, {year}
              </span>
              <span className="meta-sep" aria-hidden>
                ·
              </span>
              <span>{formatChartDate(chartDate, locale)}</span>
              <span className="meta-sep" aria-hidden>
                ·
              </span>
              <span>{countryName(country)}</span>
            </>
          ) : (
            <span>{countryName(country)}</span>
          )}
        </p>
      </div>
    </header>
  );
}
