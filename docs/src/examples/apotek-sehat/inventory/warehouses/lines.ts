import { medicineOf, type StockItem } from './data';
import { stockOf } from './stock';
import type { TransferForm } from './transfer';

// The lines of the Move stock dialog: finding a medicine to add, and the
// small edits on the form.

// findMedicines gives up to `max` medicines of the source that match the
// query (name or code, any case) and still have stock, skipping those on the
// form already. A code typed in full (a scan) comes first.
export function findMedicines(items: readonly StockItem[], query: string, taken: readonly string[], max = 5): StockItem[] {
  const q = query.trim().toLowerCase();
  if (q === '') return [];
  const open = items.filter((i) => !taken.includes(i.sku) && stockOf(i) > 0);
  const exact = open.filter((i) => i.sku.toLowerCase() === q);
  const text = (i: StockItem) => `${medicineOf(i.sku).name} ${i.sku}`.toLowerCase();
  const rest = open.filter((i) => i.sku.toLowerCase() !== q && text(i).includes(q));
  return [...exact, ...rest].slice(0, max);
}

// addLine puts a medicine on the form with an empty quantity (once).
export const addLine = (f: TransferForm, sku: string): TransferForm =>
  f.lines.some((l) => l.sku === sku) ? f : { ...f, lines: [...f.lines, { sku, qty: null }] };

export const removeLine = (f: TransferForm, sku: string): TransferForm => ({
  ...f,
  lines: f.lines.filter((l) => l.sku !== sku),
});

// readQty reads a typed quantity: digits only, empty as none.
export function readQty(text: string): number | null {
  const digits = text.replace(/\D/g, '');
  return digits === '' ? null : Number(digits);
}

export const setQty = (f: TransferForm, sku: string, qty: number | null): TransferForm => ({
  ...f,
  lines: f.lines.map((l) => (l.sku === sku ? { ...l, qty } : l)),
});

// changeFrom picks a new source: the lines stay (their hints and checks
// follow the new source); a target equal to the new source is cleared.
export const changeFrom = (f: TransferForm, from: string): TransferForm => ({ ...f, from, to: f.to === from ? null : f.to });
