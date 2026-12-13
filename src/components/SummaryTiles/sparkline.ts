// sparklinePoints turns a series into the points of an SVG polyline drawn in
// a width x height box: the first value at the left edge, the last at the
// right, the largest at the top and the smallest at the bottom, `pad` units
// inside the box so the line's stroke is not cut off. A flat series sits in
// the middle; an empty one gives no points, one value a flat line.
export function sparklinePoints(values: readonly number[], width: number, height: number, pad = 2): string {
  const nums = values.filter((v) => Number.isFinite(v));
  if (nums.length === 0) return '';
  const series = nums.length === 1 ? [nums[0], nums[0]] : nums;
  const min = Math.min(...series);
  const max = Math.max(...series);
  const inner = height - pad * 2;
  const step = (width - pad * 2) / (series.length - 1);
  const round = (n: number) => Math.round(n * 100) / 100;
  return series
    .map((v, i) => {
      const y = max === min ? height / 2 : pad + inner - ((v - min) / (max - min)) * inner;
      return `${round(pad + i * step)},${round(y)}`;
    })
    .join(' ');
}
