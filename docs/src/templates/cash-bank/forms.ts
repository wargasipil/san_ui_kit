import { isoDate, type Ymd } from '@wargasipil/san-ui-kit';
import type { Account, Txn } from './data';
import type { CashKey } from './messages';

// The two money forms: "Move money" between two accounts and "Record a
// transaction" (money in or out that is not a sale or a purchase). Their
// checks answer next to each field; their movements go into the ledger.
// Pure functions, unit-tested in the docs tests. An app's server checks the
// same again.

export interface FieldError {
  key: CashKey;
  vars?: Record<string, string | number>;
}

const pad = (n: number) => String(n).padStart(2, '0');
// atOf writes a local Date as the ledger's "2026-12-13T15:10".
export const atOf = (d: Date) => `${isoDate({ year: d.getFullYear(), month: d.getMonth() + 1, day: d.getDate() })}T${pad(d.getHours())}:${pad(d.getMinutes())}`;

// ----- Move money -----

export interface TransferForm {
  from: string | null;
  to: string | null;
  amount: number | null;
  fee: number | null;
  when: Date | null;
  note: string;
}
export type TransferErrors = Partial<Record<'from' | 'to' | 'amount' | 'fee' | 'when', FieldError>>;

// checkTransfer: both accounts chosen and different, an amount above 0, and
// the amount plus the fee within the source's balance.
export function checkTransfer(form: TransferForm, balance: (id: string) => number, money: (n: number) => string): TransferErrors {
  const errors: TransferErrors = {};
  if (!form.from) errors.from = { key: 'cash.err.fromRequired' };
  if (!form.to) errors.to = { key: 'cash.err.toRequired' };
  else if (form.from === form.to) errors.to = { key: 'cash.err.sameAccount' };
  if (form.amount === null || form.amount <= 0) errors.amount = { key: 'cash.err.amountRequired' };
  else if (form.from && form.amount + (form.fee ?? 0) > balance(form.from)) {
    errors.amount = { key: 'cash.err.amountOver', vars: { balance: money(balance(form.from)) } };
  }
  if (!form.when) errors.when = { key: 'cash.err.whenRequired' };
  return errors;
}

// balancesAfter shows both balances once the money has moved (the fee
// comes off the source); null for an account not chosen yet.
export function balancesAfter(form: TransferForm, balance: (id: string) => number): { from: number | null; to: number | null } {
  const amount = form.amount ?? 0;
  return {
    from: form.from ? balance(form.from) - amount - (form.fee ?? 0) : null,
    to: form.to && form.to !== form.from ? balance(form.to) + amount : null,
  };
}

// transferTxns are the movements of a transfer: out of one account, into
// the other, and the fee, if any, out of the source.
export function transferTxns(form: TransferForm): Omit<Txn, 'id'>[] {
  const at = atOf(form.when!);
  const amount = form.amount!;
  const note = form.note.trim() || undefined;
  const out: Omit<Txn, 'id'>[] = [
    { account: form.from!, at, amount: -amount, kind: 'transferOut', other: form.to!, note },
    { account: form.to!, at, amount, kind: 'transferIn', other: form.from!, note },
  ];
  if (form.fee) out.push({ account: form.from!, at, amount: -form.fee, kind: 'transferFee', other: form.to! });
  return out;
}

// ----- Record a transaction -----

export type Direction = 'in' | 'out';

// The categories of money that is not a sale or a purchase.
export const categories: Record<Direction, readonly string[]> = {
  in: ['otherIncome', 'ownerCapital', 'refund', 'interest'],
  out: ['utilities', 'rent', 'salaries', 'supplies', 'bankFee', 'otherExpense'],
};

export interface RecordForm {
  direction: Direction;
  account: string | null;
  amount: number | null;
  category: string;
  day: Ymd | null;
  note: string;
  proof: string | null;
}
export type RecordErrors = Partial<Record<'account' | 'amount' | 'category' | 'day', FieldError>>;

// checkRecord: an account, an amount above 0, a category of the chosen
// direction and a day.
export function checkRecord(form: RecordForm): RecordErrors {
  const errors: RecordErrors = {};
  if (!form.account) errors.account = { key: 'cash.err.accountRequired' };
  if (form.amount === null || form.amount <= 0) errors.amount = { key: 'cash.err.amountRequired' };
  if (!categories[form.direction].includes(form.category)) errors.category = { key: 'cash.err.categoryRequired' };
  if (!form.day) errors.day = { key: 'cash.err.whenRequired' };
  return errors;
}

// recordTxn is the movement of a recorded transaction, at the given time of
// day (the form asks for the day only).
export function recordTxn(form: RecordForm, time: string): Omit<Txn, 'id'> {
  return {
    account: form.account!,
    at: `${isoDate(form.day!)}T${time}`,
    amount: form.direction === 'in' ? form.amount! : -form.amount!,
    kind: 'record',
    category: form.category,
    note: form.note.trim() || undefined,
    proof: form.proof ?? undefined,
  };
}

// accountsFor lists the accounts a form can use: the active ones.
export const accountsFor = (accounts: readonly Account[]) => accounts.filter((a) => a.status === 'active');
