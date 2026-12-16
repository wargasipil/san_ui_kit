import { textMatch, type Ymd } from '@wargasipil/san-ui-kit';
import { buyMedicineOf, supplierOf } from '../../shared/buying/data';
import { type BuyOrder, needsAction, type PoStatus, poStatus } from '../../shared/buying/orders';

// The list's quick chips, period, supplier filter and search, as pure
// functions over the POs.

// Quick is a chip: 'action' (Needs action: drafts, POs waiting for goods,
// part received, received and not paid) first, then one per state.
export type Quick = 'action' | PoStatus;
export const quicks: readonly Quick[] = ['action', 'draft', 'sent', 'partial', 'received', 'closed', 'cancelled'];

export type Period = 'month' | 'last' | 'year' | 'all';
export const periods: readonly Period[] = ['month', 'last', 'year', 'all'];

// inPeriod looks at the day the PO was made.
export function inPeriod(o: BuyOrder, p: Period, today: Ymd): boolean {
  const c = o.created;
  if (p === 'all') return true;
  if (p === 'year') return c.year === today.year;
  if (p === 'month') return c.year === today.year && c.month === today.month;
  const last = today.month === 1 ? { year: today.year - 1, month: 12 } : { year: today.year, month: today.month - 1 };
  return c.year === last.year && c.month === last.month;
}

// inView: the period narrows the history only; a PO that needs action
// always shows, however old (a bill past due must not hide).
export const inView = (o: BuyOrder, p: Period, supplier: string | null, today: Ymd) =>
  (!supplier || o.supplier === supplier) && (needsAction(o) || inPeriod(o, p, today));

export const matchesQuick = (o: BuyOrder, q: Quick) => (q === 'action' ? needsAction(o) : poStatus(o) === q);

// countsOf counts the POs of each chip.
export function countsOf(orders: readonly BuyOrder[]): Record<Quick, number> {
  const out = Object.fromEntries(quicks.map((q) => [q, 0])) as Record<Quick, number>;
  for (const o of orders) {
    out[poStatus(o)]++;
    if (needsAction(o)) out.action++;
  }
  return out;
}

export function shownOrders(orders: readonly BuyOrder[], p: Period, q: Quick, supplier: string | null, today: Ymd): BuyOrder[] {
  return orders.filter((o) => inView(o, p, supplier, today) && matchesQuick(o, q));
}

// searchPo matches the number, the supplier's name or a medicine's name.
export const searchPo = textMatch<BuyOrder>((o) => [
  o.no,
  supplierOf(o.supplier).name,
  ...o.lines.map((l) => buyMedicineOf(l.sku).name),
]);

// sortKey sorts by the day made, then the number.
const pad = (n: number) => String(n).padStart(2, '0');
export const sortKey = (o: BuyOrder) => `${o.created.year}${pad(o.created.month)}${pad(o.created.day)}${o.no}`;
