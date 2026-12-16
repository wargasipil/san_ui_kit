import { compareYmd, addDays, textMatch } from '@wargasipil/san-ui-kit';
import type { PayKind } from '../../shared/selling/cart';
import { customerOf, medicineOf, today } from '../../shared/selling/data';
import type { Sale, SaleStatus } from '../../shared/selling/sales';

// The Orders list's period, quick status, payment filter and search, as pure
// functions over the sales.

export type Period = 'today' | 'yesterday' | 'week' | 'all';
export const periods: Period[] = ['today', 'yesterday', 'week', 'all'];

export type Quick = SaleStatus | 'all';
export const quicks: Quick[] = ['all', 'done', 'unpaid', 'draft', 'refunded'];

export const payKinds: PayKind[] = ['cash', 'qris', 'debit', 'wallet', 'credit'];

export function inPeriod(s: Sale, p: Period): boolean {
  if (p === 'all') return true;
  if (p === 'today') return compareYmd(s.date, today) === 0;
  if (p === 'yesterday') return compareYmd(s.date, addDays(today, -1)) === 0;
  return compareYmd(s.date, addDays(today, -6)) >= 0;
}

// countsOf counts the sales of each quick status ('all' is every one).
export function countsOf(sales: readonly Sale[]): Record<Quick, number> {
  const out: Record<Quick, number> = { all: sales.length, done: 0, unpaid: 0, draft: 0, refunded: 0 };
  for (const s of sales) out[s.status]++;
  return out;
}

// searchSale matches the number, the customer's name or a medicine's name.
export const searchSale = textMatch<Sale>((s) => [
  s.no,
  customerOf(s.customer)?.name ?? '',
  ...s.lines.map((l) => medicineOf(l.sku).name),
]);

export interface OrderFilter {
  pay: PayKind | null;
}

export const noFilter: OrderFilter = { pay: null };

export function shownSales(sales: readonly Sale[], period: Period, quick: Quick, filter: OrderFilter): Sale[] {
  return sales.filter(
    (s) => inPeriod(s, period) && (quick === 'all' || s.status === quick) && (!filter.pay || s.pay === filter.pay),
  );
}
