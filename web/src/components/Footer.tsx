import { DATA_MODE } from "../data/source";

export function Footer() {
  return (
    <footer className="footer">
      <p>Updated nightly · Top 50 · Equal weight across three sources</p>
      <p>Radio is not here yet — that&apos;s part of the story.</p>
      <p className="footer-sources">
        Sources: Spotify (kworb) · Shazam · Apple Music — personal / non-commercial
        blended chart.
      </p>
      {DATA_MODE === "SYNTHETIC_FIXTURES" && (
        <p className="footer-synth">
          Synthetic fixtures — not a live chart. Will swap to SQLite after Gate 1.
        </p>
      )}
    </footer>
  );
}
