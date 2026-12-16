import type { Ymd } from '@wargasipil/san-ui-kit';
import { today } from '../../shared/buying/data';
import { type BuyOrder, owedOf } from '../../shared/buying/orders';

// The Pay dialog and the PO's other changes (send, cancel), as pure
// functions over one PO.

export interface PayForm {
  amount: number | null;
  account: string;
  day: Ymd;
}

export const startPayForm = (o: BuyOrder): PayForm => ({ amount: owedOf(o) || null, account: 'ops', day: today });

export type PayError = 'required' | 'over';

// checkPay: an amount above 0 and no more than is owed.
export function checkPay(f: PayForm, o: BuyOrder): PayError | null {
  if (f.amount === null || f.amount <= 0) return 'required';
  return f.amount > owedOf(o) ? 'over' : null;
}

export const applyPayment = (o: BuyOrder, f: PayForm, by: string): BuyOrder => ({
  ...o,
  payments: [...o.payments, { day: f.day, amount: f.amount ?? 0, account: f.account, by }],
});

export const sendOrder = (o: BuyOrder, day: Ymd = today): BuyOrder => ({ ...o, sent: day });

export const cancelOrder = (o: BuyOrder): BuyOrder => ({ ...o, cancelled: true });

// nextNo is the next PO number of the month: PO-2612-023 after PO-2612-022.
export function nextNo(orders: readonly BuyOrder[], day: Ymd = today): string {
  const prefix = `PO-${String(day.year % 100).padStart(2, '0')}${String(day.month).padStart(2, '0')}-`;
  const last = Math.max(0, ...orders.filter((o) => o.no.startsWith(prefix)).map((o) => Number(o.no.slice(prefix.length))));
  return `${prefix}${String(last + 1).padStart(3, '0')}`;
}
