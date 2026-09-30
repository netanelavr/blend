import { usePreferences } from "../i18n";
import { DATA_MODE } from "../data/source";

export function Footer() {
  const { t } = usePreferences();
  return (
    <footer className="footer">
      <p>{t("updatedNightly")} · {t("top50")} · {t("equalWeight")}</p>
      <p>{t("radioNote")}</p>
      <p className="footer-sources">{t("sources")}: Spotify (kworb) · Shazam · Apple Music — {t("personalChart")}.</p>
      {DATA_MODE === "SYNTHETIC_FIXTURES" && <p className="footer-synth">{t("syntheticFixtures")}</p>}
    </footer>
  );
}
