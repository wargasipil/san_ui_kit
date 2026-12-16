import type { Ymd } from '@wargasipil/san-ui-kit';
import { type BuyUnit, today } from '../../shared/buying/data';
import type { BuyOrder } from '../../shared/buying/orders';

// The Receive goods dialog: the lines still to come (filled with what is
// left), its checks (an expiry must be a month after this one) and the PO
// after the goods came in.

export interface ReceiveLine {
  sku: string;
  unit: BuyUnit;
  ordered: number;
  // before is how many came in before; left how many are still to come.
  before: number;
  left: number;
  qty: string;
  batch: string;
  expiry: string;
}

export interface ReceiveForm {
  invoice: string;
  day: Ymd;
  lines: ReceiveLine[];
}

export function startReceive(o: BuyOrder): ReceiveForm {
  const lines = o.lines
    .filter((l) => l.qty > l.received)
    .map((l) => ({
      sku: l.sku,
      unit: l.unit,
      ordered: l.qty,
      before: l.received,
      left: l.qty - l.received,
      qty: String(l.qty - l.received),
      batch: '',
      expiry: '',
    }));
  return { invoice: '', day: today, lines };
}

// parseExpiry reads "12/28" or "12/2028" (month / year); null when it is not one.
export function parseExpiry(text: string): { year: number; month: number } | null {
  const m = /^(\d{1,2})\s*\/\s*(\d{2}|\d{4})$/.exec(text.trim());
  if (!m) return null;
  const month = Number(m[1]);
  const year = m[2].length === 2 ? 2000 + Number(m[2]) : Number(m[2]);
  return month >= 1 && month <= 12 ? { year, month } : null;
}

export type ExpiryError = 'required' | 'format' | 'past';

export interface LineErrors {
  qty?: boolean;
  batch?: boolean;
  expiry?: ExpiryError;
}

export interface ReceiveErrors {
  invoice?: boolean;
  // none: every quantity is 0.
  none?: boolean;
  lines: Record<string, LineErrors>;
}

const qtyOf = (l: ReceiveLine) => (/^\d+$/.test(l.qty.trim()) ? Number(l.qty) : -1);

export const receiveCount = (f: ReceiveForm) => f.lines.reduce((s, l) => s + Math.max(0, qtyOf(l)), 0);

// checkReceive: the supplier's invoice number; each quantity a whole number
// from 0 to what is left, at least one above 0; a line that came in needs
// its batch and an expiry after the current month.
export function checkReceive(f: ReceiveForm, day: Ymd = today): ReceiveErrors {
  const e: ReceiveErrors = { lines: {} };
  if (!f.invoice.trim()) e.invoice = true;
  for (const l of f.lines) {
    const q = qtyOf(l);
    const le: LineErrors = {};
    if (q < 0 || q > l.left) le.qty = true;
    if (q > 0) {
      if (!l.batch.trim()) le.batch = true;
      const exp = parseExpiry(l.expiry);
      if (!l.expiry.trim()) le.expiry = 'required';
      else if (!exp) le.expiry = 'format';
      else if (exp.year * 12 + exp.month <= day.year * 12 + day.month) le.expiry = 'past';
    }
    if (le.qty || le.batch || le.expiry) e.lines[l.sku] = le;
  }
  if (Object.keys(e.lines).length === 0 && receiveCount(f) === 0) e.none = true;
  return e;
}

export const hasErrors = (e: ReceiveErrors) => !!e.invoice || !!e.none || Object.keys(e.lines).length > 0;

// applyReceipt adds the goods to the PO's lines and the receipt to its list.
export function applyReceipt(o: BuyOrder, f: ReceiveForm, by: string): BuyOrder {
  const got = new Map(f.lines.map((l) => [l.sku, Math.max(0, qtyOf(l))]));
  const lines = o.lines.map((l) => ({ ...l, received: Math.min(l.qty, l.received + (got.get(l.sku) ?? 0)) }));
  const items = [...got.values()].filter((n) => n > 0).length;
  const receipt = { day: f.day, by, invoice: f.invoice.trim(), items, qty: receiveCount(f) };
  return { ...o, lines, receipts: [...o.receipts, receipt] };
}
