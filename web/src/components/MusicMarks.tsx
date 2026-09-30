/** Lightweight original SVG music marks — decorative only. */

export function MarkBars({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width="72"
      height="72"
      viewBox="0 0 72 72"
      fill="none"
      aria-hidden
      focusable="false"
    >
      <rect x="12" y="28" width="8" height="28" rx="4" fill="currentColor" opacity="0.22" />
      <rect x="26" y="16" width="8" height="40" rx="4" fill="currentColor" opacity="0.38" />
      <rect x="40" y="22" width="8" height="34" rx="4" fill="currentColor" opacity="0.28" />
      <rect x="54" y="10" width="8" height="46" rx="4" fill="currentColor" opacity="0.45" />
      <circle cx="16" cy="56" r="3" fill="currentColor" opacity="0.35" />
      <circle cx="30" cy="56" r="3" fill="currentColor" opacity="0.5" />
      <circle cx="44" cy="56" r="3" fill="currentColor" opacity="0.4" />
      <circle cx="58" cy="56" r="3" fill="currentColor" opacity="0.55" />
    </svg>
  );
}

export function MarkDisc({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      width="64"
      height="64"
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden
      focusable="false"
    >
      <circle cx="32" cy="32" r="26" stroke="currentColor" strokeWidth="1.25" opacity="0.28" />
      <circle cx="32" cy="32" r="18" stroke="currentColor" strokeWidth="1.25" opacity="0.2" />
      <circle cx="32" cy="32" r="6" fill="currentColor" opacity="0.35" />
      <circle cx="32" cy="32" r="2.5" fill="var(--bg, #fff)" />
      <path
        d="M38 18c6 3 10 9 10 16"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.45"
      />
    </svg>
  );
}
