import { sparklinePoints } from "../lib/sparkline";

interface Props {
  history: (number | null)[];
  width?: number;
  height?: number;
  forceAccent?: boolean;
  className?: string;
}

const ACCENT = "var(--accent)";
const FLAT = "var(--spark-muted)";

export function Sparkline({
  history,
  width = 64,
  height = 18,
  forceAccent,
  className,
}: Props) {
  const { points, rising, flat } = sparklinePoints(history, width, height);
  if (!points) {
    return (
      <svg width={width} height={height} className={className} aria-hidden>
        <circle cx={width / 2} cy={height / 2} r={2} fill={ACCENT} />
      </svg>
    );
  }
  const accent = forceAccent ?? (rising && !flat);
  const stroke = accent ? ACCENT : FLAT;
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
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={points}
      />
    </svg>
  );
}
