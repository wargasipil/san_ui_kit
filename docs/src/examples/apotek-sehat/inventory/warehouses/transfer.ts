import { compareYmd } from '@wargasipil/san-ui-kit';
import { type Batch, type StockItem, type Stocks } from './data';
import { stockOf } from './stock';

// Moving stock between warehouses (the "Pindahkan stok" dialog): the
// checks, the batches it takes (FEFO) and the stock after the move.

export interface TransferLine {
  sku: string;
  qty: number | null;
}

export interface TransferForm {
  from: string | null;
  to: string | null;
  lines: TransferLine[];
}

export interface FieldError {
  key: string;
  vars?: Record<string, string | number>;
}

export interface TransferErrors {
  from?: FieldError;
  to?: FieldError;
  lines?: FieldError;
  // line holds the answer for one line, by its SKU.
  line?: Record<string, FieldError>;
}

// available is how much of a medicine a warehouse has (0 when it has none).
export function available(stocks: Stocks, warehouse: string | null, sku: string): number {
  if (!warehouse) return 0;
  const item = stocks[warehouse]?.find((i) => i.sku === sku);
  return item ? stockOf(item) : 0;
}

// checkTransfer answers next to each field: both warehouses, two different
// ones, at least one medicine, and per line a whole number from 1 up to the
// stock the source has.
export function checkTransfer(form: TransferForm, stocks: Stocks): TransferErrors {
  const errors: TransferErrors = {};
  if (!form.from) errors.from = { key: 'wh.err.fromRequired' };
  if (!form.to) errors.to = { key: 'wh.err.toRequired' };
  else if (form.to === form.from) errors.to = { key: 'wh.err.same' };
  if (form.lines.length === 0) errors.lines = { key: 'wh.err.noLines' };
  const line: Record<string, FieldError> = {};
  for (const l of form.lines) {
    const has = available(stocks, form.from, l.sku);
    if (l.qty === null || !Number.isInteger(l.qty) || 1 > l.qty) line[l.sku] = { key: 'wh.err.qty' };
    else if (l.qty > has) line[l.sku] = { key: 'wh.err.over', vars: { n: has } };
  }
  if (Object.keys(line).length > 0) errors.line = line;
  return errors;
}

export const hasErrors = (e: TransferErrors) => Object.keys(e).length > 0;

export interface Pick {
  no: string;
  expiry: Batch['expiry'];
  qty: number;
}

// pickFefo chooses the batches a move takes: first expiry, first out (the
// batch that expires first leaves first; the same date goes by batch
// number). short is what the batches could not cover.
export function pickFefo(batches: readonly Batch[], qty: number): { picks: Pick[]; short: number } {
  const order = batches
    .filter((b) => b.qty > 0)
    .sort((a, b) => compareYmd(a.expiry, b.expiry) || a.no.localeCompare(b.no));
  const picks: Pick[] = [];
  let left = qty;
  for (const b of order) {
    if (left === 0) break;
    const take = Math.min(left, b.qty);
    picks.push({ no: b.no, expiry: b.expiry, qty: take });
    left -= take;
  }
  return { picks, short: left };
}

export interface MovedLine {
  sku: string;
  qty: number;
  picks: Pick[];
}

// applyTransfer moves the lines: the picked batches leave the source (an
// emptied batch goes away) and arrive in the target with the same number and
// date; a medicine new to the target starts with the source's minimum. It
// returns the new stocks and what each line took.
export function applyTransfer(stocks: Stocks, from: string, to: string, lines: readonly TransferLine[]) {
  const source = stocks[from].map((i) => ({ ...i, batches: [...i.batches] }));
  const target = stocks[to].map((i) => ({ ...i, batches: [...i.batches] }));
  const moved: MovedLine[] = [];
  for (const line of lines) {
    const qty = line.qty ?? 0;
    const src = source.find((i) => i.sku === line.sku);
    if (!src) throw new Error(`${from} has no ${line.sku}`);
    const { picks, short } = pickFefo(src.batches, qty);
    if (short > 0) throw new Error(`${from} has too little ${line.sku}`);
    src.batches = src.batches
      .map((b) => ({ ...b, qty: b.qty - (picks.find((p) => p.no === b.no)?.qty ?? 0) }))
      .filter((b) => b.qty > 0);
    let dst: StockItem | undefined = target.find((i) => i.sku === line.sku);
    if (!dst) {
      dst = { sku: line.sku, min: src.min, batches: [] };
      target.push(dst);
    }
    for (const p of picks) {
      const same = dst.batches.find((b) => b.no === p.no);
      if (same) dst.batches = dst.batches.map((b) => (b === same ? { ...b, qty: b.qty + p.qty } : b));
      else dst.batches = [...dst.batches, { no: p.no, expiry: p.expiry, qty: p.qty }];
    }
    moved.push({ sku: line.sku, qty, picks });
  }
  return { stocks: { ...stocks, [from]: source, [to]: target }, moved };
}
