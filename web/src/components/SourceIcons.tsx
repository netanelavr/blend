import type { SourceName } from "../types";

type IconProps = { className?: string };

/** Apple Music — eighth-note silhouette (monochrome brand mark). */
export function AppleMusicIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      width="1em"
      height="1em"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M9.2 3.4c0-.45.32-.83.76-.93l7.9-1.88a.95.95 0 0 1 1.16.93v11.2a3.5 3.5 0 1 1-1.8-3.06V6.7l-6.86 1.63v8.9a3.5 3.5 0 1 1-1.8-3.06V3.4z" />
    </svg>
  );
}

/**
 * Shazam — interlocking telemeter (S-form) silhouette.
 * Geometric mark only; no trademark wordmark text.
 */
export function ShazamIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      width="1em"
      height="1em"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M12.5 2.2c-4.2 0-7.6 3.1-7.6 7.2 0 2.6 1.4 4.9 3.5 6.2C6.2 16.9 4.9 19.2 4.9 22c0 .4.4.7.8.55 3.9-1.4 6.6-5.1 6.6-9.35 0-2.55-1.15-4.8-2.95-6.35 1.55.95 2.6 2.65 2.6 4.6 0 4.25 2.7 7.95 6.55 9.35.4.15.8-.15.8-.55 0-2.8-1.3-5.1-3.4-6.35 2.1-1.3 3.5-3.6 3.5-6.2 0-4.1-3.4-7.2-7.6-7.2zm0 2.1c2.5 0 4.5 1.85 4.5 4.3 0 1.55-.8 2.95-2.05 3.8-.4-2.85-2.25-5.25-4.75-6.45.7-.4 1.5-.65 2.3-.65z" />
    </svg>
  );
}

/** Spotify — circle with three soundwave arcs. */
export function SpotifyIcon({ className }: IconProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      width="1em"
      height="1em"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
    >
      <path d="M12 1.75a10.25 10.25 0 1 0 0 20.5 10.25 10.25 0 0 0 0-20.5zm4.55 14.75a.78.78 0 0 1-1.07.26c-2.93-1.79-6.62-2.2-10.97-1.2a.78.78 0 1 1-.34-1.52c4.74-1.08 8.8-.62 12.12 1.42a.78.78 0 0 1 .26 1.04zm1.28-2.85a.94.94 0 0 1-1.29.31c-3.35-2.06-8.46-2.66-12.42-1.45a.94.94 0 1 1-.54-1.8c4.45-1.35 10-0.68 13.82 1.66a.94.94 0 0 1 .43 1.28zm.11-2.97a1.1 1.1 0 0 1-1.5.36c-3.83-2.28-10.2-2.5-13.88-1.37a1.1 1.1 0 1 1-.66-2.1c4.2-1.32 11.1-1.08 15.56 1.58a1.1 1.1 0 0 1 .48 1.53z" />
    </svg>
  );
}

export function SourceIcon({ source, className }: { source: SourceName; className?: string }) {
  switch (source) {
    case "apple":
      return <AppleMusicIcon className={className} />;
    case "shazam":
      return <ShazamIcon className={className} />;
    case "kworb":
      return <SpotifyIcon className={className} />;
  }
}
