import { addDays, type Ymd } from '@wargasipil/san-ui-kit';
import { type BuyUnit, buyCatalog, supplierOf } from './data';

// The made-up purchase orders (PO) of the pharmacy "Apotek Sehat", shared by
// the Purchase orders and Suppliers examples, so a PO number one of them
// shows opens the same PO in the other. A PO holds its lines (ordered and
// received), the receipts of goods and the payments; its status follows from
// them (poStatus). The POs themselves are in orderData.ts (startBuyOrders).

export type PoStatus = 'draft' | 'sent' | 'partial' | 'received' | 'closed' | 'cancelled';

export interface PoLine {
  sku: string;
  unit: BuyUnit;
  qty: number;
  // received is how many of qty came in so far.
  received: number;
  price: number;
}

export interface PoReceipt {
  day: Ymd;
  by: string;
  // invoice is the supplier's invoice number that came with the goods.
  invoice: string;
  // items is how many medicines came in, qty how many units in all.
  items: number;
  qty: number;
}

export interface PoPayment {
  day: Ymd;
  amount: number;
  // account is the id of the shop's account it was paid from.
  account: string;
  by: string;
}

export interface BuyOrder {
  no: string;
  supplier: string;
  // warehouse is the id of the warehouse the goods go to.
  warehouse: string;
  created: Ymd;
  createdBy: string;
  // sent is the day it went to the supplier; null while a draft.
  sent: Ymd | null;
  cancelled: boolean;
  lines: PoLine[];
  receipts: PoReceipt[];
  payments: PoPayment[];
}

const sum = (xs: readonly number[]) => xs.reduce((a, b) => a + b, 0);

export const poTotal = (o: BuyOrder) => sum(o.lines.map((l) => l.qty * l.price));
export const orderedQty = (o: BuyOrder) => sum(o.lines.map((l) => l.qty));
export const receivedQty = (o: BuyOrder) => sum(o.lines.map((l) => l.received));
// receivedValue is what the goods received so far are worth: what is billed.
export const receivedValue = (o: BuyOrder) => sum(o.lines.map((l) => l.received * l.price));
export const paidOf = (o: BuyOrder) => sum(o.payments.map((p) => p.amount));
// owedOf is what is owed now: the goods received, less what was paid.
export const owedOf = (o: BuyOrder) => (o.cancelled ? 0 : Math.max(0, receivedValue(o) - paidOf(o)));
export const fullyReceived = (o: BuyOrder) => o.lines.length > 0 && o.lines.every((l) => l.received >= l.qty);

// poStatus: cancelled; a draft until sent; sent until goods come; partial
// until every line is in; received until paid in full; then closed (a PO
// received and paid in full closes by itself).
export function poStatus(o: BuyOrder): PoStatus {
  if (o.cancelled) return 'cancelled';
  if (!o.sent) return 'draft';
  if (receivedQty(o) === 0) return 'sent';
  if (!fullyReceived(o)) return 'partial';
  return paidOf(o) >= poTotal(o) ? 'closed' : 'received';
}

// needsAction: a PO someone has to do something with (send it, receive the
// goods, pay the bill).
export const needsAction = (o: BuyOrder) => ['draft', 'sent', 'partial', 'received'].includes(poStatus(o));

// dueOf is the day the bill is due: the supplier's terms after the first
// goods came in; null before any came.
export function dueOf(o: BuyOrder): Ymd | null {
  const first = o.receipts[0];
  return first ? addDays(first.day, supplierOf(o.supplier).termDays) : null;
}

// lastReceipt is the day the last goods came in.
export const lastReceipt = (o: BuyOrder): Ymd | null => o.receipts.at(-1)?.day ?? null;

// poNo is a PO's number: PO-YYMM-NNN.
export const poNo = (d: Ymd, n: number) =>
  `PO-${String(d.year % 100).padStart(2, '0')}${String(d.month).padStart(2, '0')}-${String(n).padStart(3, '0')}`;

// linesFor makes `items` lines that add up to `total` exactly: the medicines
// at their last price, the last line's price set so the sum is right.
export function linesFor(total: number, items: number, seed: number): PoLine[] {
  const picks = Array.from({ length: items }, (_, i) => buyCatalog[(seed * 5 + i * 3) % buyCatalog.length]);
  const share = (total * 0.8) / items;
  const lines: PoLine[] = picks.slice(0, -1).map((m) => {
    const qty = Math.max(1, Math.round(share / m.price));
    return { sku: m.sku, unit: m.units[0], qty, received: qty, price: m.price };
  });
  const last = picks[picks.length - 1];
  let rest = total - sum(lines.map((l) => l.qty * l.price));
  while (rest < last.price && lines.some((l) => l.qty > 1)) {
    const big = lines.reduce((a, b) => (b.qty * b.price > a.qty * a.price ? b : a));
    big.qty -= 1;
    big.received -= 1;
    rest += big.price;
  }
  const q0 = Math.max(1, Math.round(rest / last.price));
  let qty = 1;
  for (let q = 1; q <= q0 + 20; q++) {
    if (rest % q === 0 && (rest / q) % 100 === 0 && Math.abs(q - q0) < Math.abs(qty - q0)) qty = q;
  }
  lines.push({ sku: last.sku, unit: last.units[0], qty, received: qty, price: rest / qty });
  return lines;
}
