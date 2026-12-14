import { compareYmd, daysBetween, fromIsoDate, type Ymd } from '@wargasipil/san-ui-kit';
import type { Account, AccountType, Txn } from './data';

// The sums behind the pages: balances, the running balance of a statement,
// the month's money in and out, the last activity line, and when an account
// is due for a reconciliation. Pure functions, unit-tested in the docs tests.

export const dayOf = (at: string): Ymd => fromIsoDate(at.slice(0, 10))!;

// daysFrom counts the days from a to b: 0 on the same day, 1 the next day,
// negative when b is before a (the kit's daysBetween counts both ends).
export function daysFrom(a: Ymd, b: Ymd): number {
  const n = daysBetween(a, b) - 1;
  return compareYmd(a, b) <= 0 ? n : -n;
}
export const timeOf = (at: string) => at.slice(11, 16);

// byTime orders movements oldest first (the order the bank books them).
export const byTime = (a: Txn, b: Txn) => a.at.localeCompare(b.at) || a.id.localeCompare(b.id);

export function txnsOf(txns: readonly Txn[], account: string): Txn[] {
  return txns.filter((t) => t.account === account).sort(byTime);
}

// balanceOf is the account's balance after every movement up to `until`
// (an "at" time, inclusive); without it, now.
export function balanceOf(account: Account, txns: readonly Txn[], until?: string): number {
  return txns
    .filter((t) => t.account === account.id && (until === undefined || t.at <= until))
    .reduce((sum, t) => sum + t.amount, account.opening);
}

export interface Booked {
  txn: Txn;
  // balance is the account's balance right after this movement.
  balance: number;
}

// withRunning gives each movement of an account its running balance.
export function withRunning(account: Account, txns: readonly Txn[]): Booked[] {
  let balance = account.opening;
  return txnsOf(txns, account.id).map((txn) => {
    balance += txn.amount;
    return { txn, balance };
  });
}

export interface Totals {
  total: number;
  byType: Record<AccountType, number>;
}

// totalsOf adds up the active accounts: all money, and per type.
export function totalsOf(accounts: readonly Account[], txns: readonly Txn[]): Totals {
  const byType: Record<AccountType, number> = { cash: 0, bank: 0, wallet: 0 };
  for (const a of accounts) if (a.status === 'active') byType[a.type] += balanceOf(a, txns);
  return { total: byType.cash + byType.bank + byType.wallet, byType };
}

export interface MonthFlow {
  in: number;
  inCount: number;
  out: number;
  outCount: number;
}

// monthFlow is the money in and out of an account in one month (out as a positive sum).
export function monthFlow(txns: readonly Txn[], account: string, year: number, month: number): MonthFlow {
  const flow: MonthFlow = { in: 0, inCount: 0, out: 0, outCount: 0 };
  for (const t of txns) {
    if (t.account !== account) continue;
    const d = dayOf(t.at);
    if (d.year !== year || d.month !== month) continue;
    if (t.amount >= 0) {
      flow.in += t.amount;
      flow.inCount++;
    } else {
      flow.out -= t.amount;
      flow.outCount++;
    }
  }
  return flow;
}

// monthsOf lists the months an account has movements in, newest first.
export function monthsOf(txns: readonly Txn[], account: string): { year: number; month: number }[] {
  const seen = new Map<string, { year: number; month: number }>();
  for (const t of txns) {
    if (t.account !== account) continue;
    seen.set(t.at.slice(0, 7), { year: Number(t.at.slice(0, 4)), month: Number(t.at.slice(5, 7)) });
  }
  return [...seen.entries()].sort((a, b) => b[0].localeCompare(a[0])).map(([, m]) => m);
}

export type LastActivity =
  | { kind: 'today'; net: number; count: number }
  | { kind: 'earlier'; txn: Txn; daysAgo: number }
  | { kind: 'none' };

// lastActivity is the list's line under "Last": today's net movement and
// count when there was any today, else the last movement and how long ago.
export function lastActivity(txns: readonly Txn[], account: string, today: Ymd): LastActivity {
  const own = txnsOf(txns, account);
  const todays = own.filter((t) => compareYmd(dayOf(t.at), today) === 0);
  if (todays.length > 0) return { kind: 'today', net: todays.reduce((s, t) => s + t.amount, 0), count: todays.length };
  const last = own[own.length - 1];
  return last ? { kind: 'earlier', txn: last, daysAgo: daysFrom(dayOf(last.at), today) } : { kind: 'none' };
}

// The longest an account may go without a check: cash is counted every
// day; a bank or wallet balance is reconciled at least once a week.
export const checkEveryDays: Record<AccountType, number> = { cash: 1, bank: 7, wallet: 7 };

// isOverdue says whether the account's check (reconciliation or count) is due.
export function isOverdue(account: Account, today: Ymd): boolean {
  return account.status === 'active' && daysFrom(account.checked.date, today) >= checkEveryDays[account.type];
}

// maskNumber shows only the last four digits: "0123 4567 4821" -> "•••• 4821".
export function maskNumber(number: string): string {
  const digits = number.replace(/\D/g, '');
  return `•••• ${digits.slice(-4)}`;
}
