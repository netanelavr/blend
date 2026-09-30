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
 * Sparse (≤2 present points): short strip / tight sparkline — no tall empty #1–#50 grid.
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
  height: heightProp = 120,
  className,
}: Props) {
  const { t, locale } = usePreferences();
  const gid = useId();
  const [active, setActive] = useState<number | null>(null);
  const compact = useCompactClimb();

  const presentCount = useMemo(
    () => history.filter((r): r is number => r != null).length,
    [history]
  );
  /** ≤2 real points → compact strip; don't reserve a tall empty #1–#50 canvas. */
  const sparse = presentCount <= 2;

  const width = compact ? 360 : widthProp;
  const height = sparse
    ? compact
      ? presentCount <= 1
        ? 48
        : 88
      : presentCount <= 1
        ? 44
        : 80
    : compact
      ? 148
      : heightProp;
  const labelPx = compact ? 11 : sparse ? 10 : 9;
  const markerPx = compact ? 11 : sparse ? 10 : 9;

  /* Reserve real space for peak/current endpoint labels (EN + HE) so they never clip. */
  const pad = sparse
    ? compact
      ? { top: presentCount <= 1 ? 16 : 20, right: 12, bottom: presentCount <= 1 ? 10 : 16, left: presentCount <= 1 ? 12 : 36 }
      : { top: presentCount <= 1 ? 14 : 18, right: 12, bottom: presentCount <= 1 ? 8 : 14, left: presentCount <= 1 ? 12 : 34 }
    : compact
      ? { top: 28, right: 58, bottom: 36, left: 44 }
      : { top: 22, right: 48, bottom: 28, left: 36 };
  const innerW = width - pad.left - pad.right;
  const innerH = height - pad.top - pad.bottom;
  const n = Math.max(history.length, 1);

  /** Tight Y domain around data for sparse climbs; full chart for longer histories. */
  const yDomain = useMemo(() => {
    if (!sparse) return { lo: 1, hi: maxRank };
    const ranks = history.filter((r): r is number => r != null);
    if (!ranks.length) return { lo: 1, hi: Math.min(maxRank, 50) };
    const lo = Math.max(1, Math.min(...ranks) - 4);
    const hi = Math.min(maxRank, Math.max(...ranks) + 4);
    return { lo, hi: Math.max(hi, lo + 6) };
  }, [sparse, history, maxRank]);

  const yFor = (rank: number) =>
    pad.top + ((rank - yDomain.lo) / Math.max(yDomain.hi - yDomain.lo, 1)) * innerH;

  const points = useMemo(() => {
    return history.map((rank, i) => {
      const x =
        pad.left +
        (n === 1 ? (sparse ? 10 : innerW / 2) : (i / (n - 1)) * innerW);
      const y = rank == null ? null : yFor(rank);
      return { i, rank, x, y };
    });
  }, [history, n, innerW, innerH, pad.left, pad.top, yDomain.lo, yDomain.hi, sparse]);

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
    if (sparse && n <= 1) return "middle";
    const leftEdge = pad.left + 8;
    const rightEdge = width - pad.right - 8;
    if (x <= leftEdge + 24) return "start";
    if (x >= rightEdge - 24) return "end";
    return "middle";
  };
  const clampLabelX = (x: number) =>
    Math.min(Math.max(x, pad.left), width - pad.right);

  const activate = (i: number | null) => setActive(i);

  const guideRanks = useMemo(() => {
    if (sparse) {
      if (presentCount <= 1) return [] as number[];
      const mid = Math.round((yDomain.lo + yDomain.hi) / 2);
      return [yDomain.lo, mid, yDomain.hi].filter(
        (r, i, arr) => arr.indexOf(r) === i && r >= 1
      );
    }
    return [1, 10, 25, 50].filter((r) => r <= maxRank);
  }, [sparse, presentCount, yDomain, maxRank]);

  const samePeakCurrent =
    currentRank != null && peakRank === currentRank && presentCount <= 1;

  return (
    <div
      className={`climb-timeline${compact ? " is-compact" : ""}${
        sparse ? " is-sparse" : ""
      }${presentCount <= 1 ? " is-single" : ""}${className ? ` ${className}` : ""}`}
    >
      <div className="climb-head">
        <p className="climb-label">{t("followTheClimb")}</p>
        {!sparse ? <p className="climb-hint">{t("climbHint")}</p> : null}
      </div>
      {sparse && presentCount <= 1 ? (
        <div className="climb-strip" dir="ltr" role="img" aria-label={summary}>
          <span className="climb-strip-dot" aria-hidden />
          <span className="climb-strip-label">
            {t("peak")} / {t("current")} #{currentRank ?? peakRank}
          </span>
          {weekLabels?.[0] ? (
            <span className="climb-strip-week mono">{weekLabels[0]}</span>
          ) : null}
        </div>
      ) : (
      <div className="climb-canvas-wrap" dir="ltr">
        <svg
          className="climb-svg"
          viewBox={`0 0 ${width} ${height}`}
          width="100%"
          role="img"
          aria-label={summary}
        >
          {/* Baseline strip for single-point sparse mode */}
          {sparse && presentCount <= 1 ? (
            <line
              x1={pad.left}
              x2={width - pad.right}
              y1={pad.top + innerH / 2}
              y2={pad.top + innerH / 2}
              className="climb-grid climb-strip-line"
            />
          ) : null}

          {guideRanks.map((r) => {
            const y = yFor(r);
            return (
              <g key={r}>
                <line
                  x1={pad.left}
                  x2={width - pad.right}
                  y1={y}
                  y2={y}
                  className="climb-grid"
                />
                {!sparse || presentCount > 1 ? (
                  <text
                    x={pad.left - 8}
                    y={y + 4}
                    className="climb-axis-label"
                    textAnchor="end"
                    style={{ fontSize: labelPx }}
                  >
                    #{r}
                  </text>
                ) : null}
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
                cy={sparse && presentCount <= 1 ? pad.top + innerH / 2 : p.y}
                r={p.i === active ? 5.5 : sparse ? 4.5 : 3.5}
                className={`climb-dot${p.rank === peakRank ? " is-peak" : ""}${
                  currentPt && p.i === currentPt.i ? " is-current" : ""
                }`}
              />
            )
          )}

          {samePeakCurrent && points[0]?.rank != null ? (
            <text
              x={points[0].x + 14}
              y={pad.top + innerH / 2 + 4}
              className="climb-marker-label is-current-label"
              textAnchor="start"
              style={{ fontSize: markerPx }}
            >
              {t("peak")} / {t("current")} #{points[0].rank}
            </text>
          ) : (
            <>
              {peakPts[0] && (
                <text
                  x={clampLabelX(peakPts[0].x)}
                  y={
                    (sparse && presentCount <= 1
                      ? pad.top + innerH / 2
                      : peakPts[0].y ?? 0) -
                    (currentPt && peakPts[0].i === currentPt.i ? 14 : 12)
                  }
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
                    (sparse && presentCount <= 1
                      ? pad.top + innerH / 2
                      : currentPt.y) +
                    (peakPts[0] && peakPts[0].i === currentPt.i ? 20 : 16)
                  }
                  className="climb-marker-label is-current-label"
                  textAnchor={labelAnchor(currentPt.x)}
                  style={{ fontSize: markerPx }}
                >
                  {t("current")} #{currentRank}
                </text>
              )}
            </>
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
      )}
      {/* Hide duplicate caption when metrics already carry peak/weeks and chart is a single point */}
      {sparse && presentCount <= 1 ? null : (
        <p className="climb-summary-line" aria-hidden>
          {summary}
        </p>
      )}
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
