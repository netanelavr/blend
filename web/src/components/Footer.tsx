import { DATA_MODE } from "../data/source";

export function Footer() {
  return (
    <footer className="footer">
      <p>מתעדכן מדי לילה · 50 שירים · משקל שווה לשלושת המקורות</p>
      <p>הרדיו עוד לא פה, זה חלק מהסיפור.</p>
      <p className="footer-sources">
        מקורות: Spotify (kworb) · Shazam · Apple Music — מצעד משולב אישי/לא־מסחרי.
      </p>
      {DATA_MODE === "SYNTHETIC_FIXTURES" && (
        <p className="footer-synth">
          ⚠ נתוני הדמיה (SYNTHETIC FIXTURES) — לא מצעד אמיתי. יוחלפו ב־SQLite אחרי Gate 1.
        </p>
      )}
    </footer>
  );
}
