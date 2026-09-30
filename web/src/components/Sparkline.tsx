import { sparklinePoints } from "../lib/sparkline";

interface Props {
  history: (number | null)[];
  width?: number;
  height?: number;
  forceAccent?: boolean;
  className?: string;
}

const ACCENT = "var(--accent)";
const MUTED = "var(--muted-2)";

export function Sparkline({
  history,
  width = 72,
  height = 28,
  forceAccent,
  className,
}: Props) {
  const { points, rising, flat } = sparklinePoints(history, width, height);
  if (!points) {
    return (
      <svg width={width} height={height} className={className} aria-hidden>
        <circle cx={width / 2} cy={height / 2} r={2.5} fill={ACCENT} />
      </svg>
    );
  }
  const accent = forceAccent ?? (rising && !flat);
  const stroke = accent ? ACCENT : MUTED;
  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className={className}
      aria-hidden
    >
      <polyline
        fill="none"
        stroke={stroke}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  );
}
