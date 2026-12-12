import type { Lang } from '../i18n/translate';
import { compareYmd, weekday, type Ymd } from './calendar';
import { dateNames } from './names';
import { formatHm, type Hm } from './time';

// How the pickers show dates (guidelines, section 6, "Dates and times", rule 7):
//
//   formatDate      Fri, 18 Dec 2026            Jum, 18 Des 2026
//   formatDateTime  Fri, 18 Dec 2026 · 20:00    Jum, 18 Des 2026 · 20:00
//   formatRange     14 Nov – 13 Dec 2026        (the year once when both ends share it)
//
// Times are 24-hour in both languages. Everything is pure: the language comes in.

export function formatDate(d: Ymd, lang: Lang): string {
  const n = dateNames[lang];
  return `${n.weekdays[weekday(d) - 1]}, ${d.day} ${n.months[d.month - 1]} ${d.year}`;
}

// formatDateLong is the screen-reader form: "Friday, 18 December 2026".
export function formatDateLong(d: Ymd, lang: Lang): string {
  const n = dateNames[lang];
  return `${n.weekdaysLong[weekday(d) - 1]}, ${d.day} ${n.monthsLong[d.month - 1]} ${d.year}`;
}

export function formatDateTime(d: Ymd, t: Hm, lang: Lang): string {
  return `${formatDate(d, lang)} · ${formatHm(t)}`;
}

// formatDayMonth is "18 Dec" (no weekday, no year).
export function formatDayMonth(d: Ymd, lang: Lang): string {
  return `${d.day} ${dateNames[lang].months[d.month - 1]}`;
}

// formatShortDate is "18 Dec 2026" (no weekday).
export function formatShortDate(d: Ymd, lang: Lang): string {
  return `${formatDayMonth(d, lang)} ${d.year}`;
}

// formatRange shows a period with as little repetition as reads well:
//   7 – 13 Dec 2026, 14 Nov – 13 Dec 2026, 20 Dec 2026 – 5 Jan 2027, 18 Dec 2026 (one day).
// The ends may come in either order.
export function formatRange(a: Ymd, b: Ymd, lang: Lang): string {
  const [s, e] = compareYmd(a, b) <= 0 ? [a, b] : [b, a];
  if (compareYmd(s, e) === 0) return formatShortDate(s, lang);
  if (s.year !== e.year) return `${formatShortDate(s, lang)} – ${formatShortDate(e, lang)}`;
  if (s.month !== e.month) return `${formatDayMonth(s, lang)} – ${formatShortDate(e, lang)}`;
  return `${s.day} – ${formatShortDate(e, lang)}`;
}

// formatMonth is the calendar's title: "December 2026", "Desember 2026".
export function formatMonth(year: number, month: number, lang: Lang): string {
  return `${dateNames[lang].monthsLong[month - 1]} ${year}`;
}

// typedExample is a day in the short form people type ("18/12/26"), for hints.
export function typedExample(d: Ymd): string {
  return `${d.day}/${d.month}/${String(d.year).slice(-2)}`;
}
