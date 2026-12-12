import { compareYmd, isoDate, type Ymd } from './calendar';
import type { DateProblem } from './parse';
import { formatHm, type Hm, type TimeLimits, parseHm, timeInLimits } from './time';

// The days an app allows (guidelines, section 6, "Dates and times", rule 9):
// an earliest and a latest day, and any day it blocks (for example past days
// when scheduling). Blocked days show faded and cannot be chosen, by click or
// by typing.

export interface DayLimits {
  min?: Ymd | null;
  max?: Ymd | null;
  // isDateUnavailable blocks single days; it gets the day as a Ymd (Chakra's DateValue).
  isDateUnavailable?: ((date: Ymd) => boolean) | null;
}

// dayProblem says why a day cannot be chosen, or null when it can.
export function dayProblem(d: Ymd, limits: DayLimits): DateProblem | null {
  if (limits.min && compareYmd(d, limits.min) < 0) return { code: 'before', limit: limits.min };
  if (limits.max && compareYmd(d, limits.max) > 0) return { code: 'after', limit: limits.max };
  if (limits.isDateUnavailable?.(d)) return { code: 'blocked', date: d };
  return null;
}

export function isDayAllowed(d: Ymd, limits: DayLimits): boolean {
  return dayProblem(d, limits) === null;
}

// rangeProblem checks both ends of a period (days between them may be blocked: a report
// period over a holiday is fine).
export function rangeProblem(start: Ymd, end: Ymd, limits: DayLimits): DateProblem | null {
  return dayProblem(start, limits) ?? dayProblem(end, limits);
}

// timeProblem says why a time is outside the app's earliest and latest time.
export function timeProblem(t: Hm, limits: TimeLimits): DateProblem | null {
  if (timeInLimits(t, limits)) return null;
  const lo = parseHm(limits.min);
  if (lo && t.hour * 60 + t.minute < lo.hour * 60 + lo.minute) return { code: 'timeBefore', limit: formatHm(lo) };
  const hi = parseHm(limits.max);
  return { code: 'timeAfter', limit: hi ? formatHm(hi) : '23:59' };
}

// HolidayList is the app's holidays: days or ISO day strings ("2026-12-25").
export type HolidayList = readonly (Ymd | string)[];

// holidaySet turns the list into ISO keys for quick lookups.
export function holidaySet(list: HolidayList | undefined): ReadonlySet<string> {
  return new Set((list ?? []).map((h) => (typeof h === 'string' ? h.slice(0, 10) : isoDate(h))));
}

export function isHoliday(d: Ymd, set: ReadonlySet<string>): boolean {
  return set.has(isoDate(d));
}

// clampDay moves a day inside min and max (where a calendar opens when today is out of range).
export function clampDay(d: Ymd, limits: DayLimits): Ymd {
  if (limits.min && compareYmd(d, limits.min) < 0) return limits.min;
  if (limits.max && compareYmd(d, limits.max) > 0) return limits.max;
  return d;
}
