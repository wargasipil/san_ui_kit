import type { Ymd } from '@wargasipil/san-ui-kit';
import { type BuyUnit, buyMedicineOf, findBuyMedicine, restockSuggestions, today } from '../../shared/buying/data';
import type { BuyOrder } from '../../shared/buying/orders';
import { agreedFor } from './data';

// The Create PO page's form: its lines, the prices they start with (the
// price agreed with the supplier, else the last price), the restock
// suggestions, its checks and the PO it makes.

export interface FormLine {
  key: number;
  sku: string;
  unit: BuyUnit;
  qty: string;
  price: number | null;
}

export interface PoForm {
  supplier: string;
  warehouse: string;
  day: Ymd;
  lines: FormLine[];
}

export const newForm = (supplier = ''): PoForm => ({ supplier, warehouse: 'depan', day: today, lines: [] });

// startPrice: the agreed price in force for the supplier, else the last
// price paid for the medicine in its usual unit.
export function startPrice(supplier: string, sku: string, unit: BuyUnit): number | null {
  const agreed = agreedFor(supplier, sku, unit);
  if (agreed) return agreed.price;
  const m = buyMedicineOf(sku);
  return unit === m.units[0] ? m.price : null;
}

const nextKey = (f: PoForm) => Math.max(0, ...f.lines.map((l) => l.key)) + 1;

// addLine adds a medicine, or one more of it when it is on the form already
// (a scanner read twice).
export function addLine(f: PoForm, sku: string, qty = 1): PoForm {
  const there = f.lines.find((l) => l.sku === sku);
  if (there) {
    const n = (Number(there.qty) || 0) + qty;
    return { ...f, lines: f.lines.map((l) => (l === there ? { ...l, qty: String(n) } : l)) };
  }
  const unit = buyMedicineOf(sku).units[0];
  const line = { key: nextKey(f), sku, unit, qty: String(qty), price: startPrice(f.supplier, sku, unit) };
  return { ...f, lines: [...f.lines, line] };
}

// addFromText adds the medicine a scanned barcode (or an exact one-hit
// search) names; null when the text names none.
export function addFromText(f: PoForm, text: string): PoForm | null {
  const found = findBuyMedicine(text);
  return found.length === 1 ? addLine(f, found[0].sku) : null;
}

// fillSuggestions adds the restock suggestions that are not on the form.
export function fillSuggestions(f: PoForm): PoForm {
  return restockSuggestions()
    .filter((s) => !f.lines.some((l) => l.sku === s.sku))
    .reduce((acc, s) => addLine(acc, s.sku, s.qty), f);
}

// setSupplier changes the supplier; the lines whose price was not typed
// over take the new supplier's prices.
export function setSupplier(f: PoForm, supplier: string): PoForm {
  const lines = f.lines.map((l) =>
    l.price === startPrice(f.supplier, l.sku, l.unit) ? { ...l, price: startPrice(supplier, l.sku, l.unit) } : l,
  );
  return { ...f, supplier, lines };
}

export const setLine = (f: PoForm, key: number, change: Partial<FormLine>): PoForm => ({
  ...f,
  lines: f.lines.map((l) => (l.key === key ? { ...l, ...change } : l)),
});

// setUnit changes a line's unit and starts its price again for that unit.
export const setUnit = (f: PoForm, key: number, unit: BuyUnit): PoForm => {
  const line = f.lines.find((l) => l.key === key);
  return line ? setLine(f, key, { unit, price: startPrice(f.supplier, line.sku, unit) }) : f;
};

export const removeLine = (f: PoForm, key: number): PoForm => ({ ...f, lines: f.lines.filter((l) => l.key !== key) });

const qtyOf = (l: FormLine) => (/^\d+$/.test(l.qty.trim()) ? Number(l.qty) : 0);
export const lineTotal = (l: FormLine) => qtyOf(l) * (l.price ?? 0);
export const formTotal = (f: PoForm) => f.lines.reduce((s, l) => s + lineTotal(l), 0);

// overAgreed is the agreed price a line is above, or null when it is not.
export function overAgreed(f: PoForm, l: FormLine): number | null {
  const agreed = agreedFor(f.supplier, l.sku, l.unit);
  return agreed && l.price !== null && l.price > agreed.price ? agreed.price : null;
}

export interface PoErrors {
  supplier?: boolean;
  warehouse?: boolean;
  noLines?: boolean;
  lines: Record<number, { qty?: boolean; price?: boolean }>;
}

// checkForm: a supplier, a warehouse, at least one line, each with a whole
// quantity from 1 and a price above 0.
export function checkForm(f: PoForm): PoErrors {
  const e: PoErrors = { lines: {} };
  if (!f.supplier) e.supplier = true;
  if (!f.warehouse) e.warehouse = true;
  if (f.lines.length === 0) e.noLines = true;
  for (const l of f.lines) {
    const le = { qty: qtyOf(l) < 1 || undefined, price: !(l.price !== null && l.price > 0) || undefined };
    if (le.qty || le.price) e.lines[l.key] = le;
  }
  return e;
}

export const errorCount = (e: PoErrors) =>
  [e.supplier, e.warehouse, e.noLines].filter(Boolean).length +
  Object.values(e.lines).reduce((n, l) => n + (l.qty ? 1 : 0) + (l.price ? 1 : 0), 0);

// makeOrder turns a checked form into a PO; send: it goes to the supplier now.
export function makeOrder(f: PoForm, no: string, by: string, send: boolean): BuyOrder {
  return {
    no,
    supplier: f.supplier,
    warehouse: f.warehouse,
    created: f.day,
    createdBy: by,
    sent: send ? today : null,
    cancelled: false,
    lines: f.lines.map((l) => ({ sku: l.sku, unit: l.unit, qty: qtyOf(l), received: 0, price: l.price ?? 0 })),
    receipts: [],
    payments: [],
  };
}

// formOf fills the form from a PO: to edit a draft, or to order the same
// again (a copy is dated today).
export function formOf(o: BuyOrder, copy: boolean): PoForm {
  return {
    supplier: o.supplier,
    warehouse: o.warehouse,
    day: copy ? today : o.created,
    lines: o.lines.map((l, i) => ({ key: i + 1, sku: l.sku, unit: l.unit, qty: String(l.qty), price: l.price })),
  };
}
