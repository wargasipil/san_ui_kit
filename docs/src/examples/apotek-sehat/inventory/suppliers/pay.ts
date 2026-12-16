import { compareYmd, type Ymd } from '@wargasipil/san-ui-kit';
import type { FieldError } from './form';
import { type Bill, leftOf } from './ledger';

// The "Pay bill" dialog's logic: which bills it starts with, the checks of
// its fields and how a payment is spread over the chosen bills (the oldest
// due first). Pure functions, unit-tested in the docs tests.

export interface PayForm {
  // bills are the POs of the chosen bills.
  bills: string[];
  amount: number | null;
  account: string | null;
  day: Ymd | null;
  note: string;
}
export type PayErrors = Partial<Record<'bills' | 'amount' | 'account' | 'day', FieldError>>;

// unpaidOf lists a supplier's bills with something left, the oldest due first.
export const unpaidOf = (bills: readonly Bill[], code: string) =>
  bills.filter((b) => b.supplier === code && leftOf(b) > 0).sort((a, b) => compareYmd(a.due, b.due));

// leftOfChosen is what is left on the chosen bills.
export const leftOfChosen = (bills: readonly Bill[], chosen: readonly string[]) =>
  bills.filter((b) => chosen.includes(b.po)).reduce((sum, b) => sum + leftOf(b), 0);

// startPay fills the dialog: the given bill, or else the oldest unpaid one,
// with what is left on it, paid today from the first account.
export function startPay(bills: readonly Bill[], code: string, today: Ymd, account: string, po?: string): PayForm {
  const unpaid = unpaidOf(bills, code);
  const chosen = po && unpaid.some((b) => b.po === po) ? [po] : unpaid.slice(0, 1).map((b) => b.po);
  return { bills: chosen, amount: leftOfChosen(bills, chosen) || null, account, day: today, note: '' };
}

// checkPay: at least one bill, an amount above 0 and no more than is left
// on the chosen bills, an account and a day.
export function checkPay(form: PayForm, bills: readonly Bill[], money: (n: number) => string): PayErrors {
  const errors: PayErrors = {};
  const left = leftOfChosen(bills, form.bills);
  if (form.bills.length === 0) errors.bills = { key: 'sup.err.billsRequired' };
  if (form.amount === null || form.amount <= 0) errors.amount = { key: 'sup.err.amountRequired' };
  else if (form.bills.length > 0 && form.amount > left) errors.amount = { key: 'sup.err.amountOver', vars: { left: money(left) } };
  if (!form.account) errors.account = { key: 'sup.err.accountRequired' };
  if (!form.day) errors.day = { key: 'sup.err.dayRequired' };
  return errors;
}

export interface Allocation {
  po: string;
  amount: number;
}

// allocate spreads an amount over the chosen bills, the oldest due first;
// each bill takes at most what is left on it.
export function allocate(bills: readonly Bill[], chosen: readonly string[], amount: number): Allocation[] {
  const out: Allocation[] = [];
  let rest = amount;
  for (const b of [...bills].filter((x) => chosen.includes(x.po)).sort((a, c) => compareYmd(a.due, c.due))) {
    if (rest <= 0) break;
    const take = Math.min(rest, leftOf(b));
    if (take > 0) out.push({ po: b.po, amount: take });
    rest -= take;
  }
  return out;
}

// applyPayments adds the payments to what was paid per PO (a PO missing from
// `paid` counts as paid in full, so it never takes a payment).
export function applyPayments(paid: Readonly<Record<string, number>>, payments: readonly Allocation[]): Record<string, number> {
  const next = { ...paid };
  for (const p of payments) next[p.po] = (next[p.po] ?? 0) + p.amount;
  return next;
}
