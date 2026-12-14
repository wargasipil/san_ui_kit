import { type Customer, catalog, type Medicine, medicineOf } from './data';

// The cashier's cart, as pure functions: the lines, the bulk price, the
// totals, what needs a prescription, what the customer is allergic to, the
// quick amounts paid in cash and whether the sale can be finished.

export interface CartLine {
  sku: string;
  qty: number;
}

export type PayKind = 'cash' | 'qris' | 'debit' | 'wallet' | 'credit';

// unitPrice is the price of one unit at this quantity: the bulk price from
// its minimum on.
export function unitPrice(m: Medicine, qty: number): number {
  return m.tier && qty >= m.tier.min ? m.tier.price : m.price;
}

export const lineTotal = (l: CartLine) => unitPrice(medicineOf(l.sku), l.qty) * l.qty;
export const subtotal = (lines: readonly CartLine[]) => lines.reduce((s, l) => s + lineTotal(l), 0);
export const itemCount = (lines: readonly CartLine[]) => lines.reduce((s, l) => s + l.qty, 0);

// addLine adds n of a medicine: one more on its line, or a new line at the end.
export function addLine(lines: readonly CartLine[], sku: string, n = 1): CartLine[] {
  if (lines.some((l) => l.sku === sku)) return lines.map((l) => (l.sku === sku ? { ...l, qty: l.qty + n } : l));
  return [...lines, { sku, qty: n }];
}

// setQty sets a line's quantity; 0 or less removes it.
export function setQty(lines: readonly CartLine[], sku: string, qty: number): CartLine[] {
  if (!(qty > 0)) return lines.filter((l) => l.sku !== sku);
  return lines.map((l) => (l.sku === sku ? { ...l, qty: Math.floor(qty) } : l));
}

// nudge is the bulk hint of a line ("1 more for Rp 30,000 each"), when the
// bulk price is at most two units away.
export function nudge(l: CartLine): { more: number; price: number } | null {
  const m = medicineOf(l.sku);
  if (!m.tier || l.qty >= m.tier.min) return null;
  const more = m.tier.min - l.qty;
  return more <= 2 ? { more, price: m.tier.price } : null;
}

// needsRx lists the lines sold only with a prescription.
export const needsRx = (lines: readonly CartLine[]) => lines.filter((l) => medicineOf(l.sku).rx);

// allergyHits lists the lines the customer is allergic to.
export function allergyHits(lines: readonly CartLine[], customer: Customer | undefined): Medicine[] {
  if (!customer?.allergy) return [];
  return lines.map((l) => medicineOf(l.sku)).filter((m) => m.allergen === customer.allergy);
}

// quickAmounts are the cash amounts offered under "Paid": the next round
// amounts above the total (to 5,000, 10,000, 50,000 and 100,000), three at most.
export function quickAmounts(total: number): number[] {
  if (total <= 0) return [];
  const out: number[] = [];
  for (const step of [5000, 10000, 50000, 100000]) {
    const v = Math.ceil((total + 1) / step) * step;
    if (v > total && !out.includes(v)) out.push(v);
  }
  return out.slice(0, 3);
}

export type FinishProblem = 'empty' | 'short' | 'rx' | null;

// finishProblem says why the sale cannot be finished yet: no lines, cash
// paid short of the total, or a prescription medicine with no prescription
// attached; null when it can.
export function finishProblem(lines: readonly CartLine[], pay: PayKind, paid: number | null, rx: string | null): FinishProblem {
  if (lines.length === 0) return 'empty';
  if (needsRx(lines).length > 0 && !rx) return 'rx';
  if (pay === 'cash' && (paid ?? 0) < subtotal(lines)) return 'short';
  return null;
}

// findMedicines matches a typed query against the name, SKU and barcode;
// an exact code (a scanner's) comes back as `exact`.
export function findMedicines(query: string): { found: Medicine[]; exact: Medicine | null } {
  const q = query.trim().toLowerCase();
  if (!q) return { found: [], exact: null };
  const exact = catalog.find((m) => m.barcode === q || m.sku.toLowerCase() === q) ?? null;
  const found = catalog.filter(
    (m) => m.name.toLowerCase().includes(q) || m.sku.toLowerCase().includes(q) || m.barcode.includes(q),
  );
  return { found: found.slice(0, 8), exact };
}
