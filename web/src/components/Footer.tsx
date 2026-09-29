import type { DataMode } from "../data/source";

interface Props {
  dataMode: DataMode;
  hydrated?: boolean;
}

export function Footer({ dataMode, hydrated }: Props) {
  return (
    <footer className="footer">
      <p>מתעדכן מדי לילה · 50 שירים · משקל שווה לשלושת המקורות</p>
      <p>הרדיו עוד לא פה, זה חלק מהסיפור.</p>
      <p className="footer-sources">
        מקורות: Spotify (kworb) · Shazam · Apple Music — Chart Pulse · מצעד
        משולב אישי/לא־מסחרי.
      </p>
      {dataMode === "SYNTHETIC_FIXTURES" && (
        <p className="footer-synth">
          ⚠ נתוני הדמיה (SYNTHETIC FIXTURES) — לא מצעד אמיתי. יוחלפו ב־Postgres
          אחרי Gate 1{hydrated ? "" : " · טוען…"}.
        </p>
      )}
      {dataMode === "POSTGRES" && (
        <p className="footer-synth">נתונים חיים מ־Vercel Postgres.</p>
      )}
    </footer>
  );
}
