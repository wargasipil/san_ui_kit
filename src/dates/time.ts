// Times of day as the 24-hour text "20:05" (every language uses 24 hours:
// guidelines, section 6, "Dates and times", rule 3), and the hours and minutes
// the time columns offer.

export interface Hm {
  readonly hour: number;
  readonly minute: number;
}

// MinuteStep is how far apart the minutes of the column are; 5 by default.
export type MinuteStep = 1 | 5 | 15 | 30;
export const minuteSteps: readonly MinuteStep[] = [1, 5, 15, 30];

const pad = (n: number) => String(n).padStart(2, '0');

export function formatHm(t: Hm): string {
  return `${pad(t.hour)}:${pad(t.minute)}`;
}

// parseHm reads the kit's own "HH:mm" value (not typing: see parse.ts); null when it is not one.
export function parseHm(text: string | null | undefined): Hm | null {
  const m = /^(\d{1,2}):(\d{2})(?::\d{2}(?:\.\d+)?)?$/.exec(text?.trim() ?? '');
  if (!m) return null;
  const t = { hour: Number(m[1]), minute: Number(m[2]) };
  return t.hour < 24 && t.minute < 60 ? t : null;
}

export const toMinutes = (t: Hm) => t.hour * 60 + t.minute;

// TimeLimits are the earliest and latest time that may be chosen ("08:00", "17:30").
export interface TimeLimits {
  min?: string | null;
  max?: string | null;
}

function bounds(limits: TimeLimits): [number, number] {
  const lo = parseHm(limits.min);
  const hi = parseHm(limits.max);
  return [lo ? toMinutes(lo) : 0, hi ? toMinutes(hi) : 23 * 60 + 59];
}

export function timeInLimits(t: Hm, limits: TimeLimits): boolean {
  const [lo, hi] = bounds(limits);
  const m = toMinutes(t);
  return m >= lo && m <= hi;
}

// hourOptions lists the hours with at least one allowed minute.
export function hourOptions(step: MinuteStep, limits: TimeLimits = {}): number[] {
  const out: number[] = [];
  for (let h = 0; h < 24; h++) if (minuteOptions(h, step, limits).length > 0) out.push(h);
  return out;
}

// minuteOptions lists the minutes of the column for `hour`: every step, inside the limits.
export function minuteOptions(hour: number, step: MinuteStep, limits: TimeLimits = {}): number[] {
  const out: number[] = [];
  for (let m = 0; m < 60; m += step) if (timeInLimits({ hour, minute: m }, limits)) out.push(m);
  return out;
}

// withHour picks an hour in the columns: the minute stays when that hour allows it, else the
// nearest allowed one (or the first of the hour when nothing was chosen yet).
export function withHour(current: Hm | null, hour: number, step: MinuteStep, limits: TimeLimits = {}): Hm {
  const minutes = minuteOptions(hour, step, limits);
  const want = current?.minute ?? minutes[0] ?? 0;
  if (minutes.length === 0 || minutes.includes(want)) return { hour, minute: want };
  const nearest = minutes.reduce((a, b) => (Math.abs(b - want) < Math.abs(a - want) ? b : a));
  return { hour, minute: nearest };
}
