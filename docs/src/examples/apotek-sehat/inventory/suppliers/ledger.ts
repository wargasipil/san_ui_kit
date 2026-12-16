import { addDays, compareYmd, daysBetween, type Ymd } from '@wargasipil/san-ui-kit';
import type { PurchaseOrder, Supplier } from './data';

// What the shop owes its suppliers, worked out from the POs: a received PO
// is a bill, due the supplier's terms after the goods came in; what was paid
// on it comes from `paid` (a PO missing there is paid in full). Pure
// functions, unit-tested in the docs tests.

export interface Bill {
  po: string;
  supplier: string;
  received: Ymd;
  due: Ymd;
  total: number;
  paid: number;
}

// A bill is 'paid', 'late' (past its due day), 'soon' (due within
// SOON_DAYS) or 'open' (due later).
export type DueState = 'paid' | 'late' | 'soon' | 'open';
export const SOON_DAYS = 7;

// dayDiff is how many days b is after a (negative when before).
export function dayDiff(a: Ymd, b: Ymd): number {
  return Math.sign(compareYmd(b, a)) * (daysBetween(a, b) - 1);
}

// billsOf lists the bills of the received POs, oldest due first.
export function billsOf(
  orders: readonly PurchaseOrder[],
  suppliers: readonly Supplier[],
  paid: Readonly<Record<string, number>>,
): Bill[] {
  const terms = new Map(suppliers.map((s) => [s.code, s.termDays]));
  return orders
    .filter((o) => o.status === 'received' && o.received !== null)
    .map((o) => ({
      po: o.no,
      supplier: o.supplier,
      received: o.received!,
      due: addDays(o.received!, terms.get(o.supplier) ?? 30),
      total: o.total,
      paid: paid[o.no] ?? o.total,
    }))
    .sort((a, b) => compareYmd(a.due, b.due) || a.po.localeCompare(b.po));
}

export const leftOf = (b: Bill) => b.total - b.paid;

// billStatus is the bill's badge: nothing paid yet, part paid, or paid off.
export type BillStatus = 'unpaid' | 'partial' | 'paid';
export const billStatus = (b: Bill): BillStatus => (leftOf(b) === 0 ? 'paid' : b.paid > 0 ? 'partial' : 'unpaid');

export function dueState(b: Bill, today: Ymd): DueState {
  if (leftOf(b) <= 0) return 'paid';
  const days = dayDiff(today, b.due);
  if (days < 0) return 'late';
  return days <= SOON_DAYS ? 'soon' : 'open';
}

// Debt sums up what one supplier is owed: the amount, how many bills, the
// worst state, the first due day and how late the latest-due late bill is.
export interface Debt {
  amount: number;
  bills: number;
  state: DueState;
  due: Ymd | null;
  lateDays: number;
}

const worst: DueState[] = ['late', 'soon', 'open', 'paid'];

export function debtOf(code: string, bills: readonly Bill[], today: Ymd): Debt {
  const open = bills.filter((b) => b.supplier === code && leftOf(b) > 0);
  const states = open.map((b) => dueState(b, today));
  const state = worst.find((s) => states.includes(s)) ?? 'paid';
  const first = open[0];
  return {
    amount: open.reduce((sum, b) => sum + leftOf(b), 0),
    bills: open.length,
    state,
    due: first ? first.due : null,
    lateDays: first && state === 'late' ? dayDiff(first.due, today) : 0,
  };
}

// openOrders counts a supplier's POs that are not received yet.
export const openOrders = (orders: readonly PurchaseOrder[], code: string) =>
  orders.filter((o) => o.supplier === code && o.status === 'sent').length;

export interface ListTotals {
  debt: number;
  owing: number;
  late: number;
  lateBills: number;
  openOrders: number;
}

// listTotals are the list's three tiles, over the active suppliers: the total
// owed and to how many, what is past due and in how many bills, the open POs.
export function listTotals(
  suppliers: readonly Supplier[],
  orders: readonly PurchaseOrder[],
  bills: readonly Bill[],
  today: Ymd,
): ListTotals {
  const active = new Set(suppliers.filter((s) => s.status === 'active').map((s) => s.code));
  const open = bills.filter((b) => active.has(b.supplier) && leftOf(b) > 0);
  const late = open.filter((b) => dueState(b, today) === 'late');
  return {
    debt: open.reduce((sum, b) => sum + leftOf(b), 0),
    owing: new Set(open.map((b) => b.supplier)).size,
    late: late.reduce((sum, b) => sum + leftOf(b), 0),
    lateBills: late.length,
    openOrders: orders.filter((o) => active.has(o.supplier) && o.status === 'sent').length,
  };
}

// yearBought is what was ordered from a supplier in a year (cancelled POs
// left out): the sum and the number of POs.
export function yearBought(orders: readonly PurchaseOrder[], code: string, year: number) {
  const mine = orders.filter((o) => o.supplier === code && o.ordered.year === year && o.status !== 'cancelled');
  return { total: mine.reduce((sum, o) => sum + o.total, 0), count: mine.length };
}
