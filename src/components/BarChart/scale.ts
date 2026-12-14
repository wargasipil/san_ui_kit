// The pure geometry of BarChart: the top of the scale, the three ticks, where
// each bar sits, which x labels fit, and the paths of the lines. Plain
// functions without React, so they are unit-tested on their own.

export interface ChartPoint {
  label: string;
  value: number;
  compare?: number;
  line?: number;
}

// niceMax rounds the biggest value up to a round top for the scale (1, 2,
// 2.5, 3, 4, 5, 6, 8 or 10 times a power of ten), so the ticks 0, half and
// top read well and the bars keep most of the height: 4,812,000 ->
// 5,000,000; 5,200,000 -> 6,000,000; 92 -> 100; 0 -> 1.
export function niceMax(max: number): number {
  if (!Number.isFinite(max) || max <= 0) return 1;
  const power = 10 ** Math.floor(Math.log10(max));
  for (const step of [1, 2, 2.5, 3, 4, 5, 6, 8, 10]) {
    const top = step * power;
    if (top >= max - power * 1e-9) return top;
  }
  return 10 * power;
}

// chartMax is the top of the scale for the points: the biggest value of any
// series (bars, compare, line), rounded up by niceMax.
export function chartMax(points: readonly ChartPoint[]): number {
  let max = 0;
  for (const p of points) {
    for (const v of [p.value, p.compare, p.line]) {
      if (v !== undefined && Number.isFinite(v) && v > max) max = v;
    }
  }
  return niceMax(max);
}

// chartTicks gives the axis ticks: 0, half and the top.
export function chartTicks(max: number): number[] {
  return [0, max / 2, max];
}

// yOf turns a value into the y of the plot (0 at the top, height at 0).
// Values below 0 sit on the base line, above the top on the top.
export function yOf(value: number, max: number, height: number): number {
  if (!Number.isFinite(value) || max <= 0) return height;
  const clamped = Math.min(Math.max(value, 0), max);
  return height - (clamped / max) * height;
}

export interface Slot {
  // center is the x of the middle of the slot (labels, line points).
  center: number;
  // x and width are the bar's left edge and width.
  x: number;
  width: number;
}

// barSlots splits the plot's width into one slot per point; each bar takes
// about 70% of its slot, at most 32 px and at least 2 px, centred.
export function barSlots(count: number, left: number, width: number): Slot[] {
  if (count <= 0 || width <= 0) return [];
  const slot = width / count;
  const bar = Math.max(2, Math.min(32, slot * 0.7));
  return Array.from({ length: count }, (_, i) => {
    const center = left + slot * i + slot / 2;
    return { center, x: center - bar / 2, width: bar };
  });
}

// labelStep is how many slots one x label spans, so labels never overlap:
// 1 shows every label, 2 every other one. labelWidth is the widest label's
// width in px (with its gap).
export function labelStep(count: number, width: number, labelWidth: number): number {
  if (count <= 1 || width <= 0) return 1;
  const slot = width / count;
  return Math.max(1, Math.ceil(labelWidth / slot));
}

// shownLabel says whether the label of slot i is drawn for that step. The
// last slot always shows (it is "today" or "now" in most charts); a label
// counted from the end keeps the steps even.
export function shownLabel(i: number, count: number, step: number): boolean {
  return (count - 1 - i) % step === 0;
}

// labelPlace keeps an x label inside the chart: a label centred on its slot
// that would reach past the left (from) or right (to) edge is anchored to
// that edge instead. textWidth is the label's estimated width in px.
export function labelPlace(
  center: number,
  textWidth: number,
  from: number,
  to: number,
): { x: number; anchor: 'start' | 'middle' | 'end' } {
  const half = textWidth / 2;
  if (center + half > to) return { x: to, anchor: 'end' };
  if (center - half < from) return { x: from, anchor: 'start' };
  return { x: center, anchor: 'middle' };
}

// barPath draws a bar from the base line up to y with rounded top corners
// (radius r, smaller on thin or short bars). A zero bar draws nothing.
export function barPath(x: number, y: number, width: number, base: number, r = 4): string {
  const h = base - y;
  if (h <= 0 || width <= 0) return '';
  const rr = Math.max(0, Math.min(r, width / 2, h));
  const f = (n: number) => Math.round(n * 100) / 100;
  return [
    `M${f(x)},${f(base)}`,
    `V${f(y + rr)}`,
    `Q${f(x)},${f(y)} ${f(x + rr)},${f(y)}`,
    `H${f(x + width - rr)}`,
    `Q${f(x + width)},${f(y)} ${f(x + width)},${f(y + rr)}`,
    `V${f(base)}`,
    'Z',
  ].join(' ');
}

// linePath joins the given points (y moved down by `top`); a missing value (undefined) breaks the
// line, so a gap shows as a gap. A lone point between gaps draws nothing.
export function linePath(
  xs: readonly number[],
  values: readonly (number | undefined)[],
  max: number,
  height: number,
  top = 0,
): string {
  const parts: string[] = [];
  let open = false;
  values.forEach((v, i) => {
    if (v === undefined || !Number.isFinite(v)) {
      open = false;
      return;
    }
    const x = Math.round(xs[i] * 100) / 100;
    const y = Math.round((top + yOf(v, max, height)) * 100) / 100;
    parts.push(`${open ? 'L' : 'M'}${x},${y}`);
    open = true;
  });
  // Drop a move that no line follows.
  return parts.filter((p, i) => !(p.startsWith('M') && (i === parts.length - 1 || parts[i + 1].startsWith('M')))).join(' ');
}

// hasSeries says whether any point carries that series.
export function hasSeries(points: readonly ChartPoint[], key: 'compare' | 'line'): boolean {
  return points.some((p) => p[key] !== undefined && Number.isFinite(p[key]));
}

// tickWidth estimates the px width of the widest y tick text (about 6.5 px a
// character at the 11 px axis text), plus the gap before the plot.
export function tickWidth(texts: readonly string[]): number {
  const longest = texts.reduce((n, t) => Math.max(n, t.length), 0);
  return Math.ceil(longest * 6.5) + 8;
}
