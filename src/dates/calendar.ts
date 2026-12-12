// Plain calendar arithmetic on day values, with no time zone and no library.
// A Ymd is any value with a year, a month (1-12) and a day: Chakra's
// DateValue (CalendarDate) fits, so the pickers pass their values straight in.

export interface Ymd {
  readonly year: number;
  readonly month: number;
  readonly day: number;
}

export function ymd(year: number, month: number, day: number): Ymd {
  return { year, month, day };
}

// daysInMonth is 28 to 31 (leap years included).
export function daysInMonth(year: number, month: number): number {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

const utc = (d: Ymd) => Date.UTC(d.year, d.month - 1, d.day);

function fromUtc(ms: number): Ymd {
  const d = new Date(ms);
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() };
}

// weekday is 1 for Monday up to 7 for Sunday (ISO 8601: the kit's weeks start on Monday).
export function weekday(d: Ymd): number {
  const w = new Date(utc(d)).getUTCDay();
  return w === 0 ? 7 : w;
}

export function isSunday(d: Ymd): boolean {
  return weekday(d) === 7;
}

// compareYmd is negative when a is before b, 0 on the same day, positive after.
export function compareYmd(a: Ymd, b: Ymd): number {
  return a.year - b.year || a.month - b.month || a.day - b.day;
}

export function sameDay(a: Ymd | null | undefined, b: Ymd | null | undefined): boolean {
  return !!a && !!b && compareYmd(a, b) === 0;
}

export function addDays(d: Ymd, n: number): Ymd {
  return fromUtc(utc(d) + n * 86_400_000);
}

// addMonths keeps the day, clamped to the length of the new month (31 Jan + 1 = 28/29 Feb).
export function addMonths(d: Ymd, n: number): Ymd {
  const index = d.year * 12 + (d.month - 1) + n;
  const year = Math.floor(index / 12);
  const month = (index % 12) + 1;
  return { year, month, day: Math.min(d.day, daysInMonth(year, month)) };
}

// daysBetween counts both ends: 14 Nov to 13 Dec is 30 days, a single day is 1.
export function daysBetween(a: Ymd, b: Ymd): number {
  return Math.abs(Math.round((utc(b) - utc(a)) / 86_400_000)) + 1;
}

export function startOfMonth(d: Ymd): Ymd {
  return { year: d.year, month: d.month, day: 1 };
}

export function endOfMonth(d: Ymd): Ymd {
  return { year: d.year, month: d.month, day: daysInMonth(d.year, d.month) };
}

// todayOf is the day of `now` in the user's own time zone.
export function todayOf(now: Date = new Date()): Ymd {
  return { year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() };
}

const pad = (n: number, w = 2) => String(n).padStart(w, '0');

// isoDate is the standard day value "2026-12-18" an app sends to its server.
export function isoDate(d: Ymd): string {
  return `${pad(d.year, 4)}-${pad(d.month)}-${pad(d.day)}`;
}

// fromIsoDate reads "2026-12-18" (a longer ISO string keeps only its day); null when it is not one.
export function fromIsoDate(text: string): Ymd | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(text.trim());
  if (!m) return null;
  const d = ymd(Number(m[1]), Number(m[2]), Number(m[3]));
  return isValidYmd(d) ? d : null;
}

export function isValidYmd(d: Ymd): boolean {
  return (
    Number.isInteger(d.year) &&
    d.month >= 1 &&
    d.month <= 12 &&
    d.day >= 1 &&
    d.day <= daysInMonth(d.year, d.month)
  );
}

// plainYmd drops everything but the three numbers (a DateValue carries more).
export function plainYmd(d: Ymd): Ymd {
  return { year: d.year, month: d.month, day: d.day };
}

// orderRange puts the earlier day first: a range picked end first is swapped.
export function orderRange(a: Ymd, b: Ymd): [Ymd, Ymd] {
  return compareYmd(a, b) <= 0 ? [a, b] : [b, a];
}
