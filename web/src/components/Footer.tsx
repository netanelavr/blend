import { usePreferences } from "../i18n";
import { isSyntheticCountry, loadPageBundle } from "../data/source";

export function Footer() {
  const { t, country } = usePreferences();
  const bundle = loadPageBundle(country);
  const showSynthetic = Boolean(bundle && isSyntheticCountry(country));
  return (
    <footer className="footer">
      <p>
        {t("updatedNightly")} · {t("top50")} · {t("equalWeight")}
      </p>
      <p>{t("radioNote")}</p>
      <p className="footer-sources">
        {t("sources")}: {t("sourcesList")} — {t("personalChart")}.
      </p>
      {showSynthetic && <p className="footer-synth">{t("syntheticFixtures")}</p>}
    </footer>
  );
}
