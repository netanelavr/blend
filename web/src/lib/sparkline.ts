/** SVG polyline points from rank history. Rank 1 = top of chart. */
export function sparklinePoints(
  history: (number | null)[],
  width = 72,
  height = 28,
  maxRank = 50
): { points: string; rising: boolean; flat: boolean } {
  const vals = history.filter((v): v is number => v != null);
  if (vals.length === 0) {
    return { points: "", rising: false, flat: true };
  }

  const n = history.length;
  const coords: string[] = [];
  history.forEach((rank, i) => {
    if (rank == null) return;
    const x = n === 1 ? width / 2 : (i / (n - 1)) * width;
    const y = ((rank - 1) / (maxRank - 1)) * (height - 4) + 2;
    coords.push(`${x.toFixed(1)},${y.toFixed(1)}`);
  });

  const first = vals[0];
  const last = vals[vals.length - 1];
  const rising = last < first;
  const flat = Math.abs(last - first) <= 1 && vals.length > 1;

  return { points: coords.join(" "), rising, flat };
}
