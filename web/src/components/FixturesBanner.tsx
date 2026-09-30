import { DATA_MODE, isSyntheticCountry } from "../data/source";
import { usePreferences } from "../i18n";

/** Prominent synthetic-fixture notice — hidden for live territories. */
export function FixturesBanner({ compact }: { compact?: boolean }) {
  const { t, country } = usePreferences();
  if (!isSyntheticCountry(country)) return null;

  return (
    <aside
      className={`fixtures-banner${compact ? " fixtures-banner-compact" : ""}`}
      role="status"
      aria-live="polite"
    >
      <span className="fixtures-dot" aria-hidden />
      <div className="fixtures-copy">
        <strong className="fixtures-kicker">{t("fixturesBannerKicker")}</strong>
        <span className="fixtures-body">{t("syntheticFixtures")}</span>
      </div>
      <span className="fixtures-mode" dir="ltr">
        {DATA_MODE}
      </span>
    </aside>
  );
}
