import { COUNTRIES, type CountryCode } from "../types";
import { usePreferences } from "../i18n";
import { FIXTURE_COUNTRIES } from "../data/source";

export function CountryPicker() {
  const { country, setCountry, locale, t } = usePreferences();

  return (
    <label className="country-picker">
      <span className="country-picker-label">{t("country")}</span>
      <select
        className="country-select"
        value={country}
        aria-label={t("chooseCountry")}
        onChange={(e) => setCountry(e.target.value as CountryCode)}
      >
        {COUNTRIES.map((c) => {
          const hasData = FIXTURE_COUNTRIES.includes(c.code);
          const name = locale === "he" ? c.nameHe : c.nameEn;
          return (
            <option key={c.code} value={c.code}>
              {c.flag} {name} ({c.code}){hasData ? "" : " · …"}
            </option>
          );
        })}
      </select>
    </label>
  );
}
