import { addMonths, compareYmd, isoDate, type Ymd } from '@wargasipil/san-ui-kit';
import type { Account, Txn } from './data';
import { dayOf, daysFrom, txnsOf } from './ledger';

// Reconciling: comparing the balance the bank (or wallet) shows with the
// app's, guessing why they differ, and counting a cash drawer note by note.
// Pure functions, unit-tested in the docs tests.

// difference is what the bank shows minus what the app shows: negative when
// the bank has less (a fee the app does not know yet), 0 when they match.
export function difference(bank: number, app: number): number {
  return bank - app;
}

// Cause is a likely reason for a difference:
//   - 'missing': a movement the bank made that the app does not have yet,
//     guessed from last month (the monthly admin fee). Saving records it.
//   - 'inTransit': a movement the app has that the bank had not booked by the
//     statement's day (a deposit made late in the day).
export interface Cause {
  id: string;
  kind: 'missing' | 'inTransit';
  amount: number;
  // txn is the movement: the app's own one, or last month's for a guess.
  txn: Txn;
}

// effectOf is how much a cause explains of a difference: ticking it takes
// that much off.
export function effectOf(cause: Cause): number {
  return cause.kind === 'missing' ? cause.amount : -cause.amount;
}

// remaining is the difference the ticked causes leave unexplained.
export function remaining(diff: number, ticked: readonly Cause[]): number {
  return ticked.reduce((left, c) => left - effectOf(c), diff);
}

const monthKey = (d: Ymd) => isoDate(d).slice(0, 7);

// likelyCauses lists the reasons worth checking for a difference on a
// statement day: last month's bank fees not booked yet this month, then the
// movements of the two days before the statement (they may not have reached
// the bank). Causes that would explain the whole difference come first.
export function likelyCauses(account: Account, txns: readonly Txn[], statement: Ymd, diff: number): Cause[] {
  if (diff === 0) return [];
  const own = txnsOf(txns, account.id).filter((t) => compareYmd(dayOf(t.at), statement) <= 0);
  const thisMonth = monthKey(statement);
  const lastMonth = monthKey(addMonths({ ...statement, day: 1 }, -1));
  const fees = own.filter((t) => t.kind === 'bankFee');
  const causes: Cause[] = [];
  for (const fee of fees.filter((t) => t.at.startsWith(lastMonth))) {
    if (!fees.some((t) => t.at.startsWith(thisMonth))) causes.push({ id: `missing-${fee.id}`, kind: 'missing', amount: fee.amount, txn: fee });
  }
  const recent = own
    .filter((t) => t.kind !== 'bankFee' && daysFrom(dayOf(t.at), statement) <= 1)
    .reverse()
    .slice(0, 3)
    .map<Cause>((t) => ({ id: `transit-${t.id}`, kind: 'inTransit', amount: t.amount, txn: t }));
  causes.push(...recent);
  const whole = (c: Cause) => (effectOf(c) === diff ? 0 : 1);
  return causes.map((c, i) => ({ c, i })).sort((a, b) => whole(a.c) - whole(b.c) || a.i - b.i).map((x) => x.c);
}

// The banknotes counted in a cash drawer, largest first; coins are typed as one amount.
export const notes = [100000, 50000, 20000, 10000, 5000, 2000, 1000] as const;
export type NoteCounts = Partial<Record<(typeof notes)[number], number>>;

// countTotal adds up a cash count: each note times how many, plus the coins.
export function countTotal(counts: NoteCounts, coins: number | null): number {
  return notes.reduce((sum, n) => sum + n * (counts[n] ?? 0), 0) + (coins ?? 0);
}

// readCount reads a typed number of notes: digits only, empty is 0.
export function readCount(text: string): number {
  const digits = text.replace(/\D/g, '').slice(0, 6);
  return digits === '' ? 0 : Number(digits);
}
