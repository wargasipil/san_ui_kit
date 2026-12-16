import { compareYmd } from '@wargasipil/san-ui-kit';
import { expiryOf, stockOf } from '../../shared/stock/expiry';
import { type Batch, medicineOf, type StockItem } from './data';

// What the pages read from a warehouse's stock: the count of a medicine, its
// state against the minimum, the value, the batches that expire soon. The
// stock and expiry rules are shared with the stock example.

export { expiryOf, type ExpiryState, SOON_DAYS, stockOf } from '../../shared/stock/expiry';

export type StockState = 'ok' | 'low' | 'out';

// stateOf: out at 0, low under the minimum, else ok.
export function stateOf(item: StockItem): StockState {
  const n = stockOf(item);
  if (n === 0) return 'out';
  return item.min > n ? 'low' : 'ok';
}

export interface WarehouseCounts {
  kinds: number;
  value: number;
  low: number;
  out: number;
  // attention is every medicine under its minimum, the empty ones included.
  attention: number;
  batches: number;
  soon: number;
}

export function countsOf(items: readonly StockItem[]): WarehouseCounts {
  let value = 0;
  let low = 0;
  let out = 0;
  let batches = 0;
  let soon = 0;
  for (const item of items) {
    const n = stockOf(item);
    value += n * medicineOf(item.sku).cost;
    const s = stateOf(item);
    if (s === 'low') low++;
    if (s === 'out') out++;
    for (const b of item.batches) {
      batches++;
      if (expiryOf(b.expiry) !== 'ok') soon++;
    }
  }
  return { kinds: items.length, value, low, out, attention: low + out, batches, soon };
}

export interface BatchRow extends Batch {
  sku: string;
}

// batchRowsOf lists every batch of a warehouse, the nearest expiry first.
export function batchRowsOf(items: readonly StockItem[]): BatchRow[] {
  return items
    .flatMap((item) => item.batches.map((b) => ({ ...b, sku: item.sku })))
    .sort((a, b) => compareYmd(a.expiry, b.expiry) || a.no.localeCompare(b.no));
}
