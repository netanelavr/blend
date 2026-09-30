import { useEffect, useId, useMemo, useState } from "react";
import { usePreferences } from "../i18n";
import type { ChartRow, SongIndexEntry, SourceName } from "../types";

interface Props {
  history: (number | null)[];
  /** Optional week labels aligned to history indices (oldest → newest). */
  weekLabels?: string[];
  peakRank: number;
  currentRank: number | null;
  sourceRanks?: Partial<Record<SourceName, number | null>>;
  /** Canonical weeks-on-chart (ISO weeks / appearances) — not history point count. */
  weeksOnChart?: number;
  /** Chart size for Y scale (rank 1 at top). */
  maxRank?: number;
  width?: number;
  height?: number;
  className?: string;
}

const SOURCE_ORDER: SourceName[] = ["apple", "shazam", "kworb"];
const SOURCE_SHORT: Record<SourceName, string> = {
  apple: "A",
  shazam: "S",
  kworb: "K",
};

function useCompactClimb(): boolean {
  const [compact, setCompact] = useState(() =>
    typeof window !== "undefined" ? window.matchMedia("(max-width: 639px)").matches : false
  );
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const onChange = () => setCompact(mq.matches);
    onChange();
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return compact;
}

/**
 * Follow the climb — exploratory rank timeline.
 * Time axis is always chronological left→right (dir=ltr), independent of UI language.
 * Rank axis: #1 at top. Null weeks are honest gaps (no interpolated line).
 * Mobile uses a native compact SVG (not a shrunk desktop viewBox) so axis labels stay ≥11px.
 */
export function ClimbTimeline({
  history,
  weekLabels,
  peakRank,
  currentRank,
  sourceRanks,
  weeksOnChart,
  maxRank = 50,
  width: widthProp = 520,
  height: heightProp = 160,
  className,
}: Props) {
  const { t, locale } = usePreferences();
  const gid = useId();
  const [active, setActive] = useState<number | null>(null);
  const compact = useCompactClimb();

  const width = compact ? 360 : widthProp;
  const height = compact ? 220 : heightProp;
  const labelPx = compact ? 11 : 9;
  const markerPx = compact ? 11 : 9;

  /* Reserve real space for peak/current endpoint labels (EN + HE) so they never clip. */
  const pad = compact
    ? { top: 28, right: 58, bottom: 40, left: 44 }
    : { top: 24, right: 52, bottom: 34, left: 40 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;
  const n = Math.max(history.length, 1);

  const points = useMemo(() => {
    return history.map((rank, i) => {
      const x = pad.left + (n === 1 ? innerW / 2 : (i / (n - 1)) * innerW);
      const y =
        rank == null
          ? null
          : pad.top + ((rank - 1) / Math.max(maxRank - 1, 1)) * innerH;
      return { i, rank, x, y };
    });
  }, [history, n, innerW, innerH, maxRank, pad.left, pad.top]);

  /** Segment polylines only across consecutive non-null ranks (honest gaps). */
  const segments = useMemo(() => {
    const segs: string[] = [];
    let buf: string[] = [];
    for (const p of points) {
      if (p.y == null || p.rank == null) {
        if (buf.length > 1) segs.push(buf.join(" "));
        buf = [];
        continue;
      }
      buf.push(`${p.x.toFixed(1)},${p.y.toFixed(1)}`);
    }
    if (buf.length > 1) segs.push(buf.join(" "));
    return segs;
  }, [points]);

  const peakPts = points.filter((p) => p.rank === peakRank && p.y != null);
  const currentPt =
    currentRank != null
      ? [...points].reverse().find((p) => p.rank === currentRank && p.y != null)
      : undefined;

  const activePt = active != null ? points[active] : null;
  const labelFor = (i: number) =>
    weekLabels?.[i] ??
    (locale === "he" ? `שבוע ${i + 1}` : `W${i + 1}`);

  const summary = useMemo(() => {
    const present = history.filter((r): r is number => r != null);
    if (!present.length) return t("climbSummaryEmpty");
    const best = Math.min(...present);
    const latest = present[present.length - 1];
    const weeks =
      typeof weeksOnChart === "number" && weeksOnChart >= 0
        ? weeksOnChart
        : present.length;
    const weeksWord = weeks === 1 ? t("weekSingular") : t("weeksPlural");
    return t("climbSummary")
      .replace("{weeks}", String(weeks))
      .replace("{weeksWord}", weeksWord)
      .replace("{peak}", String(best))
      .replace("{current}", String(latest));
  }, [history, t, weeksOnChart]);

  const labelAnchor = (x: number): "start" | "middle" | "end" => {
    const leftEdge = pad.left + 8;
    const rightEdge = width - pad.right - 8;
    if (x <= leftEdge + 24) return "start";
    if (x >= rightEdge - 24) return "end";
    return "middle";
  };
  const clampLabelX = (x: number) =>
    Math.min(Math.max(x, pad.left), width - pad.right);

  const activate = (i: number | null) => setActive(i);

  return (
    <div className={`climb-timeline${compact ? " is-compact" : ""}${className ? ` ${className}` : ""}`}>
      <div className="climb-head">
        <p className="climb-label">{t("followTheClimb")}</p>
        <p className="climb-hint">{t("climbHint")}</p>
      </div>
      <div className="climb-canvas-wrap" dir="ltr">
        <svg
          className="climb-svg"
          viewBox={`0 0 ${width} ${height}`}
          width="100%"
          role="img"
          aria-label={summary}
        >
          {/* rank guide lines */}
          {[1, 10, 25, 50].filter((r) => r <= maxRank).map((r) => {
            const y = pad.top + ((r - 1) / Math.max(maxRank - 1, 1)) * innerH;
            return (
              <g key={r}>
                <line
                  x1={pad.left}
                  x2={width - pad.right}
                  y1={y}
                  y2={y}
                  className="climb-grid"
                />
                <text
                  x={pad.left - 8}
                  y={y + 4}
                  className="climb-axis-label"
                  textAnchor="end"
                  style={{ fontSize: labelPx }}
                >
                  #{r}
                </text>
              </g>
            );
          })}

          {segments.map((pts, idx) => (
            <polyline
              key={`${gid}-seg-${idx}`}
              className="climb-line"
              fill="none"
              points={pts}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}

          {points.map((p) =>
            p.y == null || p.rank == null ? (
              <circle
                key={`gap-${p.i}`}
                cx={p.x}
                cy={pad.top + innerH / 2}
                r={2}
                className="climb-gap"
                aria-hidden
              />
            ) : (
              <circle
                key={`pt-${p.i}`}
                cx={p.x}
                cy={p.y}
                r={p.i === active ? 5.5 : 3.5}
                className={`climb-dot${p.rank === peakRank ? " is-peak" : ""}${
                  currentPt && p.i === currentPt.i ? " is-current" : ""
                }`}
              />
            )
          )}

          {peakPts[0] && (
            <text
              x={clampLabelX(peakPts[0].x)}
              y={(peakPts[0].y ?? 0) - (currentPt && peakPts[0].i === currentPt.i ? 14 : 12)}
              className="climb-marker-label"
              textAnchor={labelAnchor(peakPts[0].x)}
              style={{ fontSize: markerPx }}
            >
              {t("peak")} #{peakRank}
            </text>
          )}
          {currentPt && currentPt.y != null && (
            <text
              x={clampLabelX(currentPt.x)}
              y={
                currentPt.y +
                (peakPts[0] && peakPts[0].i === currentPt.i ? 20 : 16)
              }
              className="climb-marker-label is-current-label"
              textAnchor={labelAnchor(currentPt.x)}
              style={{ fontSize: markerPx }}
            >
              {t("current")} #{currentRank}
            </text>
          )}

          {/* hit targets — always chronological LTR */}
          {points.map((p) => (
            <rect
              key={`hit-${p.i}`}
              x={p.x - Math.max(innerW / n / 2, 14)}
              y={pad.top - 4}
              width={Math.max(innerW / n, 28)}
              height={innerH + 8}
              className="climb-hit"
              tabIndex={0}
              role="button"
              aria-label={
                p.rank == null
                  ? `${labelFor(p.i)} — ${t("climbGap")}`
                  : `${labelFor(p.i)} — #${p.rank}`
              }
              onMouseEnter={() => activate(p.i)}
              onMouseLeave={() => activate(null)}
              onFocus={() => activate(p.i)}
              onBlur={() => activate(null)}
              onTouchStart={(e) => {
                e.preventDefault();
                activate(p.i);
              }}
            />
          ))}
        </svg>

        {activePt && (
          <div className="climb-tooltip" role="status" aria-live="polite" dir="ltr">
            <span className="climb-tip-week">{labelFor(activePt.i)}</span>
            <span className="climb-tip-rank">
              {activePt.rank == null ? t("climbGap") : `#${activePt.rank}`}
            </span>
            {activePt.rank != null && sourceRanks && active === history.length - 1 ? (
              <span className="climb-tip-sources">
                {SOURCE_ORDER.map((s) => {
                  const r = sourceRanks[s];
                  return (
                    <span key={s} className={r != null ? "on" : "off"}>
                      {SOURCE_SHORT[s]}
                      {r != null ? r : "—"}
                    </span>
                  );
                })}
              </span>
            ) : null}
          </div>
        )}
      </div>
      <p className="climb-summary-line" aria-hidden>
        {summary}
      </p>
      <p className="visually-hidden">{summary}</p>
    </div>
  );
}

/** @deprecated Prefer climbTrajectory() — kept for call-site compatibility. */
export function weekLabelsFromSong(song: SongIndexEntry, historyLen: number): string[] {
  const apps = song.appearances;
  if (!apps.length) {
    return Array.from({ length: historyLen }, (_, i) => `W${i + 1}`);
  }
  // Only real appearance weeks — never pad with phantom W1 placeholders.
  return apps.map(
    (app) => `${app.year}-W${String(app.week).padStart(2, "0")}`
  );
}

/** @deprecated Prefer climbTrajectory() — kept for call-site compatibility. */
export function weekLabelsFromHero(hero: ChartRow, week: number, year: number): string[] {
  const weeks =
    typeof hero.weeks_on_chart === "number" && hero.weeks_on_chart > 0
      ? hero.weeks_on_chart
      : Math.min(hero.rank_history.length, 1) || 1;
  const n = Math.min(weeks, Math.max(hero.rank_history.length, 1));
  return Array.from({ length: n }, (_, i) => {
    const w = week - (n - 1 - i);
    if (w < 1) return `${year - 1}-W${String(w + 52).padStart(2, "0")}`;
    return `${year}-W${String(w).padStart(2, "0")}`;
  });
}
