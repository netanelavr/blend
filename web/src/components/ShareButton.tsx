import { useEffect, useRef, useState } from "react";
import { usePreferences } from "../i18n";
import { shareOrCopy } from "../lib/share";

interface Props {
  songTitle?: string;
  songArtist?: string;
}

export function ShareButton({ songTitle, songArtist }: Props) {
  const { t, locale, countryName, country } = usePreferences();
  const [status, setStatus] = useState<"idle" | "copied" | "failed">("idle");
  const resetTimer = useRef<number | null>(null);
  const isSong = Boolean(songTitle);

  useEffect(() => {
    return () => {
      if (resetTimer.current != null) window.clearTimeout(resetTimer.current);
    };
  }, []);

  const statusLabel =
    status === "copied" ? t("linkCopied") : status === "failed" ? t("copyFailed") : "";
  const ariaLabel = isSong ? t("shareSong") : t("shareChart");

  const onShare = async () => {
    const url = window.location.href;
    const title = isSong
      ? `${songTitle}${songArtist ? ` — ${songArtist}` : ""}`
      : t("pageTitle");
    const text = isSong
      ? `${songTitle}${songArtist ? ` — ${songArtist}` : ""} · ${t("pageTitle")}`
      : `${t("weeklyChart")} · ${countryName(country)}`;

    const outcome = await shareOrCopy({ title, text, url });
    if (outcome === "cancelled" || outcome === "shared") {
      setStatus("idle");
      return;
    }

    setStatus(outcome === "copied" ? "copied" : "failed");
    if (resetTimer.current != null) window.clearTimeout(resetTimer.current);
    resetTimer.current = window.setTimeout(() => setStatus("idle"), 2200);
  };

  return (
    <>
      <button
        type="button"
        className="control-btn share-btn"
        onClick={() => void onShare()}
        aria-label={ariaLabel}
        title={ariaLabel}
        data-share-status={status}
        lang={locale === "he" ? "he" : "en"}
      >
        <span className="share-icon" aria-hidden>
          {status === "copied" ? (
            <svg viewBox="0 0 16 16" width="16" height="16" fill="none">
              <path
                d="M3.5 8.2 6.4 11l6.1-6.4"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          ) : (
            <svg viewBox="0 0 16 16" width="16" height="16" fill="none">
              <circle cx="12" cy="3.5" r="1.7" stroke="currentColor" strokeWidth="1.4" />
              <circle cx="4" cy="8" r="1.7" stroke="currentColor" strokeWidth="1.4" />
              <circle cx="12" cy="12.5" r="1.7" stroke="currentColor" strokeWidth="1.4" />
              <path
                d="M5.5 7.2 10.5 4.3M5.5 8.8l5 2.9"
                stroke="currentColor"
                strokeWidth="1.4"
                strokeLinecap="round"
              />
            </svg>
          )}
        </span>
        <span className="control-label share-label">
          <span className={status === "idle" ? "is-visible" : undefined}>{t("share")}</span>
          <span className={status !== "idle" ? "is-visible" : undefined}>
            {statusLabel || t("linkCopied")}
          </span>
        </span>
      </button>
      <span className="sr-only" role="status" aria-live="polite">
        {statusLabel}
      </span>
    </>
  );
}
