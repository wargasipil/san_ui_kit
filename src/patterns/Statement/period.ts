import { addDays, addMonths, daysInMonth, weekday, type Ymd } from '../../dates/calendar';
import { dateNames } from '../../dates/names';
import type { Texts } from '../../i18n/context';
import type { Lang } from '../../i18n/translate';
import type { StatementTextName } from './texts';

// The period of a statement (guidelines section 5, "Financial statements",
// rule 4): a day, a week (Monday to Sunday), a month or a year. The period
// line follows the kind ("Untuk bulan Desember 2026"), the compare column is
// the previous period of the same kind, and the balance sheet is "as of" the
// period's last day. Pure: the language and texts come in.

export type PeriodKind = 'day' | 'week' | 'month' | 'year';
export const periodKinds: readonly PeriodKind[] = ['day', 'week', 'month', 'year'];

export interface StatementPeriod {
  kind: PeriodKind;
  // start and end are the first and last day, both inside the period.
  start: Ymd;
  end: Ymd;
}

// periodOf gives the period of `kind` that holds `day`.
export function periodOf(kind: PeriodKind, day: Ymd): StatementPeriod {
  const d = { year: day.year, month: day.month, day: day.day };
  switch (kind) {
    case 'day':
      return { kind, start: d, end: d };
    case 'week': {
      const start = addDays(d, 1 - weekday(d));
      return { kind, start, end: addDays(start, 6) };
    }
    case 'month':
      return {
        kind,
        start: { year: d.year, month: d.month, day: 1 },
        end: { year: d.year, month: d.month, day: daysInMonth(d.year, d.month) },
      };
    case 'year':
      return { kind, start: { year: d.year, month: 1, day: 1 }, end: { year: d.year, month: 12, day: 31 } };
  }
}

// previousPeriod is the period of the same kind just before `p`.
export function previousPeriod(p: StatementPeriod): StatementPeriod {
  switch (p.kind) {
    case 'day':
      return periodOf('day', addDays(p.start, -1));
    case 'week':
      return periodOf('week', addDays(p.start, -7));
    case 'month':
      return periodOf('month', addMonths(p.start, -1));
    case 'year':
      return periodOf('year', { year: p.start.year - 1, month: 1, day: 1 });
  }
}

// longDate: "13 December 2026", "13 Desember 2026".
export function longDate(d: Ymd, lang: Lang): string {
  return `${d.day} ${dateNames[lang].monthsLong[d.month - 1]} ${d.year}`;
}

// longRange: "7 – 13 December 2026", "28 December 2026 – 3 January 2027".
export function longRange(a: Ymd, b: Ymd, lang: Lang): string {
  const month = (d: Ymd) => dateNames[lang].monthsLong[d.month - 1];
  if (a.year !== b.year) return `${longDate(a, lang)} – ${longDate(b, lang)}`;
  if (a.month !== b.month) return `${a.day} ${month(a)} – ${longDate(b, lang)}`;
  return `${a.day} – ${longDate(b, lang)}`;
}

// periodLabel is the period's column heading, short: "13 Des 2026",
// "7–13 Des 2026", "Des 2026", "2026". For the balance sheet (`asOf`) it is
// the last day: "31 Des 2026".
export function periodLabel(p: StatementPeriod, lang: Lang, asOf = false): string {
  const months = dateNames[lang].months;
  const short = (d: Ymd) => `${d.day} ${months[d.month - 1]} ${d.year}`;
  if (asOf) return short(p.end);
  switch (p.kind) {
    case 'day':
      return short(p.start);
    case 'week':
      if (p.start.year !== p.end.year) return `${short(p.start)}–${short(p.end)}`;
      if (p.start.month !== p.end.month) return `${p.start.day} ${months[p.start.month - 1]}–${short(p.end)}`;
      return `${p.start.day}–${short(p.end)}`;
    case 'month':
      return `${months[p.start.month - 1]} ${p.start.year}`;
    case 'year':
      return String(p.start.year);
  }
}

// periodLine is the period line under the statement's title:
//   flow (profit and loss, cash flow, changes in equity):
//     "For the day 13 December 2026", "For the week 7 – 13 December 2026",
//     "For the month of December 2026", "For the year ended 31 December 2026"
//   asOf (balance sheet): "As of 31 December 2026"
export function periodLine(p: StatementPeriod, texts: Texts<StatementTextName>, asOf = false): string {
  const { lang } = texts;
  if (asOf) return texts.text('asOf', { date: longDate(p.end, lang) });
  switch (p.kind) {
    case 'day':
      return texts.text('forDay', { date: longDate(p.start, lang) });
    case 'week':
      return texts.text('forWeek', { range: longRange(p.start, p.end, lang) });
    case 'month':
      return texts.text('forMonth', { month: `${dateNames[lang].monthsLong[p.start.month - 1]} ${p.start.year}` });
    case 'year':
      return texts.text('forYear', { date: longDate(p.end, lang) });
  }
}
