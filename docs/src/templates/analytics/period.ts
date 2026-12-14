import { addDays, addMonths, compareYmd, dateNames, daysBetween, daysInMonth, type Lang, type Ymd } from '@wargasipil/san-ui-kit';

// The periods of the Analytics page: the quick choices (the last 14 days is
// where the page opens), a range of the user's own, the period before of the
// same length (what the tiles compare with) and how a period reads on the
// period button ("14 hari terakhir · 1–14 Des").

export type Quick = 'today' | 'last7' | 'last14' | 'last30' | 'thisMonth' | 'lastMonth' | 'last90' | 'custom';
export const quicks: readonly Exclude<Quick, 'custom'>[] = [
  'today',
  'last7',
  'last14',
  'last30',
  'thisMonth',
  'lastMonth',
  'last90',
];

export interface Range {
  start: Ymd;
  end: Ymd;
}

export interface Period extends Range {
  quick: Quick;
}

// quickRange is the first and last day of a quick choice, worked out from today.
export function quickRange(q: Exclude<Quick, 'custom'>, today: Ymd): [Ymd, Ymd] {
  switch (q) {
    case 'today':
      return [today, today];
    case 'last7':
      return [addDays(today, -6), today];
    case 'last14':
      return [addDays(today, -13), today];
    case 'last30':
      return [addDays(today, -29), today];
    case 'thisMonth':
      return [{ ...today, day: 1 }, today];
    case 'lastMonth': {
      const m = addMonths({ ...today, day: 1 }, -1);
      return [m, { ...m, day: daysInMonth(m.year, m.month) }];
    }
    case 'last90':
      return [addDays(today, -89), today];
  }
}

export function quickPeriod(q: Exclude<Quick, 'custom'>, today: Ymd): Period {
  const [start, end] = quickRange(q, today);
  return { quick: q, start, end };
}

// customPeriod is a range the user chose (the ends in either order).
export function customPeriod(a: Ymd, b: Ymd): Period {
  const [start, end] = compareYmd(a, b) <= 0 ? [a, b] : [b, a];
  return { quick: 'custom', start, end };
}

// dayCount is the number of days in a period, both ends counted.
export const dayCount = (p: Range) => daysBetween(p.start, p.end);

// previousOf is the period of the same length just before (1–14 Dec: 17–30 Nov).
export function previousOf(p: Range): Range {
  const n = dayCount(p);
  return { start: addDays(p.start, -n), end: addDays(p.start, -1) };
}

// dayMonth is a day without its year: "14 Des".
export const dayMonth = (d: Ymd, lang: Lang) => `${d.day} ${dateNames[lang].months[d.month - 1]}`;

// shortRange is a period without its year, as the toolbar shows it:
// "1–14 Des", "17 Nov – 14 Des", one day "14 Des"; with the years when they differ.
export function shortRange(p: Range, lang: Lang): string {
  const { start: s, end: e } = p;
  if (s.year !== e.year) return `${dayMonth(s, lang)} ${s.year} – ${dayMonth(e, lang)} ${e.year}`;
  if (compareYmd(s, e) === 0) return dayMonth(e, lang);
  if (s.month === e.month) return `${s.day}–${dayMonth(e, lang)}`;
  return `${dayMonth(s, lang)} – ${dayMonth(e, lang)}`;
}
