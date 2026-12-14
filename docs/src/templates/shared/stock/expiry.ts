import { addDays, compareYmd, type Ymd } from '@wargasipil/san-ui-kit';
import { type StockItem, today } from './data';

// What every stock page reads from a medicine's batches: the stock (their
// sum) and how close a batch is to its expiry.

export const stockOf = (item: StockItem) => item.batches.reduce((sum, b) => sum + b.qty, 0);

// SOON_DAYS: a batch that expires within this many days needs action.
export const SOON_DAYS = 90;

export type ExpiryState = 'expired' | 'month' | 'soon' | 'ok';

// expiryOf: past its date, within a month (red), within three months
// (amber), or fine.
export function expiryOf(expiry: Ymd, on: Ymd = today): ExpiryState {
  if (compareYmd(expiry, on) < 0) return 'expired';
  if (compareYmd(expiry, addDays(on, 30)) <= 0) return 'month';
  if (compareYmd(expiry, addDays(on, SOON_DAYS)) <= 0) return 'soon';
  return 'ok';
}

// monthsLeft is how many whole months are left before the expiry (at least
// 1): "2 months" on a badge.
export function monthsLeft(expiry: Ymd, on: Ymd = today): number {
  const months = (expiry.year - on.year) * 12 + expiry.month - on.month - (on.day > expiry.day ? 1 : 0);
  return Math.max(1, months);
}
