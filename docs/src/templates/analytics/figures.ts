import { addDays, compareYmd, dateNames, daysBetween, type Lang, weekday, type Ymd } from '@wargasipil/san-ui-kit';
import { cashiers, DAYS, firstDay, products } from './data';
import { dayCount, dayMonth, previousOf, type Range, shortRange } from './period';

// The numbers of the Analytics page, worked out from the made-up days of
// data.ts: the totals of a period and their change against the period of the
// same length before it (the tiles), and the period cut into days, weeks or
// months (the chart and the Daily table). An app gets these from its server.

export type Grain = 'day' | 'week' | 'month';
export const grains: readonly Grain[] = ['day', 'week', 'month'];

// dayIndex is a day's place in the data (0 = the first day with data; before it, below 0).
export const dayIndex = (d: Ymd) =>
  compareYmd(d, firstDay) >= 0 ? daysBetween(firstDay, d) - 1 : 1 - daysBetween(d, firstDay);
export const dayAt = (i: number) => addDays(firstDay, i);

// indexes lists the data's day indexes inside a range (days without data left out).
export function indexes(r: Range): number[] {
  const from = Math.max(0, dayIndex(r.start));
  const to = Math.min(DAYS - 1, dayIndex(r.end));
  const out: number[] = [];
  for (let i = from; i <= to; i++) out.push(i);
  return out;
}

// covered: the data holds every day of the range.
export const covered = (r: Range) => indexes(r).length === dayCount(r);

export interface Totals {
  sales: number;
  cost: number;
  profit: number;
  tx: number;
  items: number;
  // perDay is the sales on an average day of the period.
  perDay: number;
}

const sum = (xs: readonly number[], at: readonly number[]) => at.reduce((a, i) => a + xs[i], 0);

export function totalsOf(r: Range): Totals {
  const at = indexes(r);
  const sales = products.reduce((a, p) => a + sum(p.value, at), 0);
  const cost = products.reduce((a, p) => a + sum(p.cost, at), 0);
  const tx = cashiers.reduce((a, c) => a + sum(c.tx, at), 0);
  const items = cashiers.reduce((a, c) => a + sum(c.items, at), 0);
  return { sales, cost, profit: sales - cost, tx, items, perDay: Math.round(sales / dayCount(r)) };
}

// change is the change against before in whole percent (9 for +9%); null when
// the period before is not all in the data or was zero.
export function change(now: number, before: number | null): number | null {
  if (before === null || before === 0) return null;
  return Math.round((now / before - 1) * 100);
}

export interface Compared {
  now: Totals;
  // before is the period of the same length just before; null when the data does not reach back that far.
  before: Totals | null;
}

export function compare(r: Range): Compared {
  const prev = previousOf(r);
  return { now: totalsOf(r), before: covered(prev) ? totalsOf(prev) : null };
}

export interface Bucket extends Range {
  key: string;
  sales: number;
  cost: number;
  profit: number;
  tx: number;
  items: number;
}

// bucketStart is the first day of the day's day, week (Monday) or month.
export function bucketStart(d: Ymd, grain: Grain): Ymd {
  if (grain === 'day') return d;
  if (grain === 'week') return addDays(d, 1 - weekday(d));
  return { ...d, day: 1 };
}

// buckets cuts a range into days, weeks or months; the first and last are
// cut to the range (a week that starts before the range starts on its first day).
export function buckets(r: Range, grain: Grain): Bucket[] {
  const out: Bucket[] = [];
  for (const i of indexes(r)) {
    const d = dayAt(i);
    const start = bucketStart(d, grain);
    const key = `${start.year}-${start.month}-${start.day}`;
    let b = out[out.length - 1];
    if (!b || b.key !== key) {
      b = { key, start: compareYmd(start, r.start) < 0 ? r.start : start, end: d, sales: 0, cost: 0, profit: 0, tx: 0, items: 0 };
      out.push(b);
    }
    b.end = d;
    for (const p of products) {
      b.sales += p.value[i];
      b.cost += p.cost[i];
    }
    for (const c of cashiers) {
      b.tx += c.tx[i];
      b.items += c.items[i];
    }
    b.profit = b.sales - b.cost;
  }
  return out;
}

export type DailyKey = 'date' | 'sales' | 'cost' | 'profit' | 'margin' | 'tx' | 'items';

// dailyValue is what a Daily table column sorts by.
export function dailyValue(b: Bucket, key: DailyKey): number {
  if (key === 'date') return b.start.year * 10000 + b.start.month * 100 + b.start.day;
  if (key === 'margin') return b.sales === 0 ? 0 : b.profit / b.sales;
  return b[key];
}

// bucketLabel is a bucket's short name under a chart bar: "1 Des", a week by
// its first day "7 Des", a month "Des".
export function bucketLabel(b: Bucket, grain: Grain, lang: Lang): string {
  return grain === 'month' ? dateNames[lang].months[b.start.month - 1] : dayMonth(b.start, lang);
}

// bucketName is a bucket's name in the table: "14 Des", "7–13 Des", "Desember 2026".
export function bucketName(b: Bucket, grain: Grain, lang: Lang): string {
  if (grain === 'day') return dayMonth(b.start, lang);
  if (grain === 'week') return shortRange(b, lang);
  return `${dateNames[lang].monthsLong[b.start.month - 1]} ${b.start.year}`;
}
