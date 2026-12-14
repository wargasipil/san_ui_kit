import { compareYmd, type Ymd } from '@wargasipil/san-ui-kit';
import type { FieldError } from './form';
import { leftOf, type Receivable } from './ledger';

// The "Receive payment" dialog's logic, the mirror of the supplier's Pay
// bills: which receipts it starts with, the checks of its fields and how a
// payment is spread over the chosen receipts (the oldest due first). Pure
// functions, unit-tested in the docs tests.

export interface ReceiveForm {
  // receipts are the numbers of the chosen credit receipts.
  receipts: string[];
  amount: number | null;
  account: string | null;
  day: Ymd | null;
  note: string;
}
export type ReceiveErrors = Partial<Record<'receipts' | 'amount' | 'account' | 'day', FieldError>>;

export const openOf = (all: readonly Receivable[], id: string) =>
  all.filter((r) => r.customer === id && leftOf(r) > 0).sort((a, b) => compareYmd(a.due, b.due));

export const leftOfChosen = (all: readonly Receivable[], chosen: readonly string[]) =>
  all.filter((r) => chosen.includes(r.no)).reduce((sum, r) => sum + leftOf(r), 0);

// startReceive fills the dialog: the given receipt, or else the oldest open
// one, with what is left on it, received today into the first account.
export function startReceive(all: readonly Receivable[], id: string, today: Ymd, account: string, no?: string): ReceiveForm {
  const open = openOf(all, id);
  const chosen = no && open.some((r) => r.no === no) ? [no] : open.slice(0, 1).map((r) => r.no);
  return { receipts: chosen, amount: leftOfChosen(all, chosen) || null, account, day: today, note: '' };
}

export function checkReceive(form: ReceiveForm, all: readonly Receivable[], money: (n: number) => string): ReceiveErrors {
  const errors: ReceiveErrors = {};
  const left = leftOfChosen(all, form.receipts);
  if (form.receipts.length === 0) errors.receipts = { key: 'cust.err.receiptsRequired' };
  if (form.amount === null || form.amount <= 0) errors.amount = { key: 'cust.err.amountRequired' };
  else if (form.receipts.length > 0 && form.amount > left) errors.amount = { key: 'cust.err.amountOver', vars: { left: money(left) } };
  if (!form.account) errors.account = { key: 'cust.err.accountRequired' };
  if (!form.day) errors.day = { key: 'cust.err.dayRequired' };
  return errors;
}

export interface Allocation {
  no: string;
  amount: number;
}

// allocate spreads an amount over the chosen receipts, the oldest due first.
export function allocate(all: readonly Receivable[], chosen: readonly string[], amount: number): Allocation[] {
  const out: Allocation[] = [];
  let rest = amount;
  for (const r of all.filter((x) => chosen.includes(x.no)).sort((a, b) => compareYmd(a.due, b.due))) {
    if (rest <= 0) break;
    const take = Math.min(rest, leftOf(r));
    if (take > 0) out.push({ no: r.no, amount: take });
    rest -= take;
  }
  return out;
}

export function applyPayments(paid: Readonly<Record<string, number>>, payments: readonly Allocation[]): Record<string, number> {
  const next = { ...paid };
  for (const p of payments) next[p.no] = (next[p.no] ?? 0) + p.amount;
  return next;
}
