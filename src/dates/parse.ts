import { compareYmd, daysInMonth, orderRange, type Ymd } from './calendar';
import { dateNames } from './names';
import type { Hm } from './time';

// Reading what people type into a picker field (guidelines, section 6, "Dates
// and times", rule 6). Day first, always:
//
//   30/6/26  18-12-26  18.12.2026  181226  18122026  1812   a date
//   18/12                                                 no year: this year
//   26                                                    a two-digit year is 20xx
//   18/12 2010   18/12/26 20.10                           a date with a time
//   1/12-13/12   1/12/26 - 13/12/26   1-12-13-12          a range
//   2010   20.10   20:10   20   905                       a time (24-hour)
//
// The display forms the fields show ("Fri, 18 Dec 2026", "Jum, 18 Des 2026 ·
// 20:00", "14 Nov – 13 Dec 2026") read back too, so an untouched field parses.
// A result is null for empty text, else ok with the value, or a problem that
// says why it cannot be used (messages.ts turns it into words).

export type DateProblem =
  | { code: 'format' }
  | { code: 'month'; month: number }
  | { code: 'day'; year: number; month: number; max: number }
  | { code: 'hour'; hour: number }
  | { code: 'minute'; minute: number }
  | { code: 'needTime' }
  | { code: 'blocked'; date: Ymd }
  | { code: 'before'; limit: Ymd }
  | { code: 'after'; limit: Ymd }
  | { code: 'timeBefore'; limit: string }
  | { code: 'timeAfter'; limit: string };

export type Parsed<T> = { ok: true; value: T; thisYear: boolean } | { ok: false; problem: DateProblem };

const fail = (problem: DateProblem): { ok: false; problem: DateProblem } => ({ ok: false, problem });

interface DayParts {
  day: number;
  month: number;
  year?: number;
}

// fullYear turns a typed year into four digits: 26 -> 2026.
function fullYear(text: string): number | null {
  if (text.length === 2) return 2000 + Number(text);
  if (text.length === 4) return Number(text);
  return null;
}

// monthNumber finds a month by its English or Indonesian name or short name.
function monthNumber(word: string): number | null {
  const w = word.toLowerCase().replace(/\.$/, '');
  for (const n of Object.values(dateNames)) {
    for (const list of [n.months, n.monthsLong]) {
      const i = list.findIndex((m) => m.toLowerCase() === w);
      if (i >= 0) return i + 1;
    }
  }
  return null;
}

// dayParts reads the numbers of one typed or shown day, before any check.
function dayParts(raw: string): DayParts | null {
  const text = raw.trim();
  const digits = /^\d+$/.exec(text);
  if (digits) {
    if (text.length === 4) return { day: Number(text.slice(0, 2)), month: Number(text.slice(2)) };
    if (text.length === 6 || text.length === 8) {
      const year = fullYear(text.slice(4));
      return year === null ? null : { day: Number(text.slice(0, 2)), month: Number(text.slice(2, 4)), year };
    }
    return null;
  }
  const typed = /^(\d{1,2})[/.-](\d{1,2})(?:[/.-](\d{2}|\d{4}))?$/.exec(text);
  if (typed) {
    const year = typed[3] ? fullYear(typed[3]) : undefined;
    return { day: Number(typed[1]), month: Number(typed[2]), ...(year ? { year } : {}) };
  }
  // The display form, with or without its weekday and year: "Fri, 18 Dec 2026", "18 Des".
  const shown = /^(?:[\p{L}]+,?\s+)?(\d{1,2})\s+([\p{L}]+\.?)(?:\s+(\d{4}))?$/u.exec(text);
  if (shown) {
    const month = monthNumber(shown[2]);
    if (month === null) return null;
    return { day: Number(shown[1]), month, ...(shown[3] ? { year: Number(shown[3]) } : {}) };
  }
  return null;
}

function checkParts(p: DayParts, today: Ymd): Parsed<Ymd> {
  const year = p.year ?? today.year;
  if (p.month < 1 || p.month > 12) return fail({ code: 'month', month: p.month });
  const max = daysInMonth(year, p.month);
  if (p.day < 1 || p.day > max) return fail({ code: 'day', year, month: p.month, max });
  return { ok: true, value: { year, month: p.month, day: p.day }, thisYear: p.year === undefined };
}

// parseDateText reads one day. today gives the year when none is typed.
export function parseDateText(text: string, today: Ymd): Parsed<Ymd> | null {
  if (!text.trim()) return null;
  const p = dayParts(text);
  return p ? checkParts(p, today) : fail({ code: 'format' });
}

// parseTimeText reads a 24-hour time.
export function parseTimeText(text: string): Parsed<Hm> | null {
  const t = text.trim();
  if (!t) return null;
  const m = /^(\d{1,2})[:.](\d{2})$/.exec(t);
  let parts: [string, string];
  if (m) parts = [m[1], m[2]];
  else if (/^\d{1,4}$/.test(t)) parts = t.length <= 2 ? [t, '0'] : [t.slice(0, -2), t.slice(-2)];
  else return fail({ code: 'format' });
  const hour = Number(parts[0]);
  const minute = Number(parts[1]);
  if (hour > 23) return fail({ code: 'hour', hour });
  if (minute > 59) return fail({ code: 'minute', minute });
  return { ok: true, value: { hour, minute }, thisYear: false };
}

export interface DateTimeValue {
  date: Ymd;
  time: Hm;
}

// parseDateTimeText reads a day and a time: "18/12 2010", "18/12/26 20.10",
// "Fri, 18 Dec 2026 · 20:00". A day alone uses `time` when the field already
// has one, else asks for a time.
export function parseDateTimeText(text: string, today: Ymd, time?: Hm | null): Parsed<DateTimeValue> | null {
  const t = text.trim();
  if (!t) return null;
  const dot = t.split(/\s*·\s*/);
  let datePart = t;
  let timePart: string | null = null;
  if (dot.length === 2) [datePart, timePart] = dot;
  else if (!dayParts(t)) {
    const last = /^(.*?[^\s,])[\s,]+(\d{1,2}[:.]\d{2}|\d{1,4})$/.exec(t);
    if (last && dayParts(last[1])) [datePart, timePart] = [last[1], last[2]];
  }
  const date = parseDateText(datePart, today);
  if (!date || !date.ok) return date ?? fail({ code: 'format' });
  if (timePart === null) {
    return time ? { ok: true, value: { date: date.value, time }, thisYear: date.thisYear } : fail({ code: 'needTime' });
  }
  const hm = parseTimeText(timePart);
  if (!hm || !hm.ok) return hm ?? fail({ code: 'format' });
  return { ok: true, value: { date: date.value, time: hm.value }, thisYear: date.thisYear };
}

export type RangeValue = [Ymd, Ymd];

// The words and marks that split a range: an en or em dash, " - " with
// spaces, "to", "s.d.", "sampai".
const rangeWords = /\s*(?:–|—|\s-\s|\s+to\s+|\s+s\.?\s?d\.?\s+|\s+sampai\s+)\s*/i;

// pairOf finds where a range splits into its two days.
function pairOf(text: string): [string, string][] {
  const words = text.split(rangeWords);
  if (words.length === 2) return [[words[0], words[1]]];
  if (words.length > 2) return [];
  const groups = text.split('-');
  if (groups.length === 1) return [[text, text]];
  if (groups.length === 2) return [[groups[0], groups[1]], [text, text]];
  // Dashes inside the days too (1-12-13-12-26): try every split into two days of 2 or 3 numbers.
  // Three numbers are one day typed with dashes (18-12-26): a one-day range.
  const out: [string, string][] = groups.length === 3 ? [[text, text]] : [];
  for (let i = 2; i <= 3; i++) {
    const rest = groups.length - i;
    if (rest >= 2 && rest <= 3) out.push([groups.slice(0, i).join('-'), groups.slice(i).join('-')]);
  }
  return out;
}

function parsePair(a: string, b: string, today: Ymd): Parsed<RangeValue> {
  const end = dayParts(b);
  let start = dayParts(a);
  // "7 – 13 Dec 2026": a bare day number takes the end's month and year.
  if (!start && end && /^\s*\d{1,2}\s*$/.test(a)) start = { day: Number(a), month: end.month, year: end.year };
  if (!start || !end) return fail({ code: 'format' });
  // A start without a year takes the end's year, or the year before when it would come after the end.
  if (start.year === undefined && end.year !== undefined) {
    const sameYear = { ...start, year: end.year };
    start = compareYmd(sameYear, end as Ymd) > 0 ? { ...start, year: end.year - 1 } : sameYear;
  }
  const s = checkParts(start, today);
  if (!s.ok) return s;
  const e = checkParts(end, today);
  if (!e.ok) return e;
  return { ok: true, value: orderRange(s.value, e.value), thisYear: s.thisYear && e.thisYear };
}

// parseRangeText reads a period: "1/12-13/12", "1/12/26 - 13/12/26", "14 Nov – 13 Dec 2026".
// The end before the start swaps them; one day alone is a one-day range.
export function parseRangeText(text: string, today: Ymd): Parsed<RangeValue> | null {
  const t = text.trim();
  if (!t) return null;
  let first: Parsed<RangeValue> | null = null;
  for (const [a, b] of pairOf(t)) {
    const r = parsePair(a, b, today);
    if (r.ok) return r;
    first ??= r;
  }
  return first ?? fail({ code: 'format' });
}
