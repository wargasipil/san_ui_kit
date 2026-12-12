// The numbers of a long job's window (guidelines section 6, "Loading", rule
// 4): how far it is, the amount line ("48 MB / 120 MB · 40%"), the step line
// and the time left. Plain functions, tested in Node.

export interface JobProgress {
  // value of total done so far (bytes, items).
  value: number;
  total: number;
  // unit: 'bytes' shows KB / MB / GB; 'count' (default) shows the numbers.
  unit?: 'bytes' | 'count';
}

export interface JobStep {
  // current is the step running now, from 1.
  current: number;
  total: number;
  // label names the step ("Encoding").
  label?: string;
}

const clamp01 = (n: number) => (Number.isFinite(n) ? Math.min(1, Math.max(0, n)) : 0);

// jobFraction is how far the job is (0..1), or null when it is not known (the
// bar then moves without a value). The amount wins over the step; a step
// counts the ones before it as done.
export function jobFraction(progress?: JobProgress, step?: JobStep): number | null {
  if (progress && progress.total > 0) return clamp01(progress.value / progress.total);
  if (step && step.total > 0) return clamp01((step.current - 1) / step.total);
  return null;
}

// formatBytes writes a size with one decimal below 10 ("4.5 MB", "48 MB").
export function formatBytes(bytes: number): string {
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let n = Math.max(0, bytes);
  let u = 0;
  while (n >= 1024 && u < units.length - 1) {
    n /= 1024;
    u++;
  }
  const digits = u === 0 || n >= 10 ? 0 : 1;
  return `${n.toFixed(digits)} ${units[u]}`;
}

// amountParts are the pieces of the amount line: "{value} / {total} · {percent}%".
export function amountParts(progress: JobProgress): { value: string; total: string; percent: string } {
  const show = (n: number) => (progress.unit === 'bytes' ? formatBytes(n) : String(Math.round(n)));
  const percent = Math.floor(clamp01(progress.total > 0 ? progress.value / progress.total : 0) * 100);
  return { value: show(progress.value), total: show(progress.total), percent: String(percent) };
}

// estimateSecondsLeft guesses the time left from the time spent so far and
// how far the job is. It gives null while a guess would be noise: under 2 s
// of work or under 2 % done.
export function estimateSecondsLeft(elapsedMs: number, fraction: number | null): number | null {
  if (fraction === null || fraction < 0.02 || elapsedMs < 2000) return null;
  if (fraction >= 1) return 0;
  return Math.round(((elapsedMs / 1000) * (1 - fraction)) / fraction);
}

export type DurationText =
  | { key: 'seconds'; vars: { n: number } }
  | { key: 'minutes'; vars: { n: number } }
  | { key: 'hours'; vars: { n: number; m: number } };

// durationText rounds a time left for people: seconds in fives under a
// minute, whole minutes under an hour, then hours and minutes.
export function durationText(seconds: number): DurationText {
  const s = Math.max(0, Math.round(seconds));
  if (s < 60) return { key: 'seconds', vars: { n: Math.max(5, Math.ceil(s / 5) * 5) } };
  if (s < 3600) return { key: 'minutes', vars: { n: Math.round(s / 60) } };
  const minutes = Math.round(s / 60);
  return { key: 'hours', vars: { n: Math.floor(minutes / 60), m: minutes % 60 } };
}
