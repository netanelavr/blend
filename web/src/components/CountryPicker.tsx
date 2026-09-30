import { useEffect, useId, useRef, useState } from "react";
import { COUNTRIES, type CountryCode } from "../types";
import { usePreferences } from "../i18n";
import { FIXTURE_COUNTRIES } from "../data/source";

export function CountryPicker() {
  const { country, setCountry, locale, t } = usePreferences();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const listId = useId();

  const current = COUNTRIES.find((c) => c.code === country) ?? COUNTRIES[0];
  const currentName = locale === "he" ? current.nameHe : current.nameEn;

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div className={`country-picker${open ? " is-open" : ""}`} ref={rootRef}>
      <button
        type="button"
        className="country-trigger"
        aria-label={t("chooseCountry")}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="country-flag" aria-hidden>
          {current.flag}
        </span>
        <span className="country-name">{currentName}</span>
        <svg className="country-chevron" width="10" height="10" viewBox="0 0 10 10" aria-hidden>
          <path d="M2 3.5 L5 7 L8 3.5" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {open ? (
        <ul className="country-popover" role="listbox" id={listId} aria-label={t("chooseCountry")}>
          {COUNTRIES.map((c) => {
            const hasData = FIXTURE_COUNTRIES.includes(c.code);
            const name = locale === "he" ? c.nameHe : c.nameEn;
            const selected = c.code === country;
            return (
              <li key={c.code} role="presentation">
                <button
                  type="button"
                  role="option"
                  aria-selected={selected}
                  className={`country-option${selected ? " is-current" : ""}${hasData ? "" : " is-soon"}`}
                  onClick={() => {
                    setCountry(c.code as CountryCode);
                    setOpen(false);
                  }}
                >
                  <span className="country-option-main">
                    <span className="country-flag" aria-hidden>
                      {c.flag}
                    </span>
                    <span className="country-option-name">{name}</span>
                    {!hasData ? <span className="country-soon">{t("soon")}</span> : null}
                  </span>
                  {selected ? (
                    <svg className="country-check" width="14" height="14" viewBox="0 0 14 14" aria-hidden>
                      <path
                        d="M3 7.2 L5.8 10 L11 4"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.6"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  ) : null}
                </button>
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
