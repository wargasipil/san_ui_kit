import { compareYmd, textMatch, type Ymd } from '@wargasipil/san-ui-kit';
import { expiryOf, medicineOf, type Movement, now, type Stocks, today } from './data';

// The Batches page as pure functions: every batch in stock in every
// warehouse, the quick chips (what needs action), the filter, the search and
// disposing of an expired batch.

export interface BatchRow {
  warehouse: string;
  sku: string;
  no: string;
  expiry: Ymd;
  qty: number;
}

export const batchKey = (r: Pick<BatchRow, 'warehouse' | 'sku' | 'no'>) => `${r.warehouse}/${r.sku}/${r.no}`;

// batchRows lists the batches with stock, the nearest expiry first.
export function batchRows(stocks: Stocks): BatchRow[] {
  return Object.entries(stocks)
    .flatMap(([warehouse, items]) =>
      items.flatMap((i) => i.batches.filter((b) => b.qty > 0).map((b) => ({ warehouse, sku: i.sku, ...b }))),
    )
    .sort((a, b) => compareYmd(a.expiry, b.expiry) || a.no.localeCompare(b.no) || a.warehouse.localeCompare(b.warehouse));
}

// Quick is a chip: 'action' (expired or within three months), each of those
// three on its own, or every batch.
export type Quick = 'action' | 'expired' | 'month' | 'soon' | 'all';
export const quicks: readonly Quick[] = ['action', 'expired', 'month', 'soon', 'all'];

export function inQuick(r: BatchRow, q: Quick): boolean {
  if (q === 'all') return true;
  const e = expiryOf(r.expiry);
  return q === 'action' ? e !== 'ok' : e === q;
}

export const quickCounts = (rows: readonly BatchRow[]) =>
  Object.fromEntries(quicks.map((q) => [q, rows.filter((r) => inQuick(r, q)).length])) as Record<Quick, number>;

export interface BatchFilter {
  warehouse: string | null;
  sku: string | null;
}

export const noBatchFilter: BatchFilter = { warehouse: null, sku: null };

export const inFilter = (r: BatchRow, f: BatchFilter) =>
  (!f.warehouse || r.warehouse === f.warehouse) && (!f.sku || r.sku === f.sku);

export const searchBatch = textMatch<BatchRow>((r) => [r.no, medicineOf(r.sku).name, r.sku]);

// disposeBatch takes a batch out of stock (it is destroyed) and writes the
// movement: its whole quantity out, nothing left.
export function disposeBatch(stocks: Stocks, r: BatchRow): { stocks: Stocks; movement: Movement } {
  const items = stocks[r.warehouse].map((i) =>
    i.sku === r.sku ? { ...i, batches: i.batches.filter((b) => b.no !== r.no) } : i,
  );
  const movement: Movement = {
    id: `dispose-${batchKey(r)}`,
    warehouse: r.warehouse,
    date: today,
    time: now,
    sku: r.sku,
    batch: r.no,
    kind: 'disposal',
    qty: -r.qty,
    ref: '',
    left: 0,
  };
  return { stocks: { ...stocks, [r.warehouse]: items }, movement };
}
