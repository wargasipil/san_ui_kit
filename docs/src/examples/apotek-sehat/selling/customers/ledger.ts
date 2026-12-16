import { addDays, compareYmd, daysBetween, type Ymd } from '@wargasipil/san-ui-kit';
import { CREDIT_DAYS, type Customer, type Prescription, type Receipt } from './data';

// What the customer pages work out from the receipts: the spending of the
// last twelve months, the last purchase, what is still owed (a receipt paid
// on credit is due CREDIT_DAYS later; `paid` holds what was paid on it), and
// what needs attention. Pure functions, unit-tested in the docs tests.

// dayOf reads the day of a receipt's time ("2026-12-06T10:42").
export const dayOf = (at: string): Ymd => ({ year: Number(at.slice(0, 4)), month: Number(at.slice(5, 7)), day: Number(at.slice(8, 10)) });

// dayDiff is how many days b is after a (negative when before).
export const dayDiff = (a: Ymd, b: Ymd) => Math.sign(compareYmd(b, a)) * (daysBetween(a, b) - 1);

export interface Receivable {
  no: string;
  customer: string;
  date: Ymd;
  due: Ymd;
  total: number;
  paid: number;
}

export const leftOf = (r: Receivable) => r.total - r.paid;
export const isLate = (r: Receivable, today: Ymd) => leftOf(r) > 0 && dayDiff(today, r.due) < 0;

// receivablesOf lists the receipts bought on credit with something left on
// them, the oldest due first.
export function receivablesOf(receipts: readonly Receipt[], paid: Readonly<Record<string, number>>): Receivable[] {
  return receipts
    .filter((r) => r.pay === 'credit')
    .map((r) => {
      const date = dayOf(r.at);
      return { no: r.no, customer: r.customer, date, due: addDays(date, CREDIT_DAYS), total: r.total, paid: paid[r.no] ?? r.total };
    })
    .filter((r) => leftOf(r) > 0)
    .sort((a, b) => compareYmd(a.due, b.due) || a.no.localeCompare(b.no));
}

export interface Stats {
  // count and total of the receipts of the last twelve months.
  count: number;
  total: number;
  // average is the total per receipt, rounded to Rp 100.
  average: number;
  last: Receipt | undefined;
}

// yearReceipts are one customer's receipts of the twelve months up to
// today, newest first.
export function yearReceipts(id: string, receipts: readonly Receipt[], today: Ymd): Receipt[] {
  const since = addDays(today, -365);
  return receipts
    .filter((r) => r.customer === id && compareYmd(dayOf(r.at), since) > 0)
    .sort((a, b) => b.at.localeCompare(a.at));
}

// statsOf sums up one customer's receipts of the twelve months up to today.
export function statsOf(id: string, receipts: readonly Receipt[], today: Ymd): Stats {
  const mine = yearReceipts(id, receipts, today);
  const total = mine.reduce((sum, r) => sum + r.total, 0);
  return { count: mine.length, total, average: mine.length ? Math.round(total / mine.length / 100) * 100 : 0, last: mine[0] };
}

// CustomerRow is a customer with what the list shows of it, worked out once.
export interface CustomerRow {
  c: Customer;
  stats: Stats;
  // owed is what is left on the customer's credit receipts; activeRx how
  // many of its prescriptions are still active.
  owed: number;
  activeRx: number;
}

export function rowsOf(
  customers: readonly Customer[],
  receipts: readonly Receipt[],
  receivables: readonly Receivable[],
  prescriptions: readonly Prescription[],
  today: Ymd,
): CustomerRow[] {
  return customers.map((c) => ({
    c,
    stats: statsOf(c.id, receipts, today),
    owed: receivables.filter((r) => r.customer === c.id).reduce((sum, r) => sum + leftOf(r), 0),
    activeRx: prescriptions.filter((p) => p.customer === c.id && p.status === 'active').length,
  }));
}

// lastKey sorts by the last purchase (the list's default, newest first).
export const lastKey = (r: CustomerRow) => r.stats.last?.at ?? '';

// attentionKey sorts "Needs attention": money owed first, then prescriptions.
export const attentionKey = (r: CustomerRow) => r.owed * 100 + r.activeRx;

export const needsAttention = (r: CustomerRow) => r.owed > 0 || r.activeRx > 0;

// sortByLast is the list's first order: the newest purchase first.
export const sortByLast = (rows: readonly CustomerRow[]) => [...rows].sort((a, b) => lastKey(b).localeCompare(lastKey(a)));
