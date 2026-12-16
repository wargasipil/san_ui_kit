import type { Ymd } from '@wargasipil/san-ui-kit';
import { medicineOf, type Movement, now, type StockCount, type StockItem, type Stocks, today } from './data';

// A stock count (Opname) as pure functions: its lines (one per batch in
// stock, in shelf order), the count typed on each, the differences, the
// summary and the stock after it.

export type CountStatus = 'running' | 'paused';

export interface CountLine {
  // key is "SKU/batch".
  key: string;
  sku: string;
  batch: string;
  shelf: string;
  // system is the stock the books say; counted is what is on the shelf
  // (null until it is counted).
  system: number;
  counted: number | null;
}

// Count is a stock count still open: running, or paused to go on later.
export interface Count {
  no: string;
  warehouse: string;
  status: CountStatus;
  date: Ymd;
  time: string;
  by: string;
  // shelves is the part of the warehouse counted ("A–D").
  shelves: string;
  lines: CountLine[];
}

export const SHELVES = 'A–D';

// linesOf lists a warehouse's batches in stock, the shelves A to D in four
// equal parts, six levels each.
export function linesOf(items: readonly StockItem[]): CountLine[] {
  const rows = items.flatMap((i) => i.batches.filter((b) => b.qty > 0).map((b) => ({ sku: i.sku, batch: b.no, system: b.qty })));
  const per = Math.max(1, Math.ceil(rows.length / 4));
  return rows.map((r, i) => ({
    key: `${r.sku}/${r.batch}`,
    ...r,
    shelf: `${'ABCD'[Math.floor(i / per)]}-${1 + (i % 6)}`,
    counted: null,
  }));
}

// runningCount is the count of the main warehouse that started this
// morning: 806 of its 1,284 lines counted, 12 of them with a difference.
export function runningCount(stocks: Stocks): Count {
  const lines = linesOf(stocks.depan);
  const first = lines.length - 806;
  const shifts = [-2, -1, 3];
  return {
    no: 'OP-2612-02',
    warehouse: 'depan',
    status: 'running',
    date: today,
    time: '08:00',
    by: 'Admin Bayu',
    shelves: SHELVES,
    lines: lines.map((l, i) => {
      if (i < first) return l;
      const k = i - first - 33;
      const j = k / 67;
      const off = k >= 0 && k % 67 === 0 && j < 12;
      return { ...l, counted: off ? Math.max(0, l.system + shifts[j % 3]) : l.system };
    }),
  };
}

// newCount starts a count of every batch of a warehouse.
export const newCount = (stocks: Stocks, warehouse: string, no: string, by: string): Count => ({
  no,
  warehouse,
  status: 'running',
  date: today,
  time: now,
  by,
  shelves: SHELVES,
  lines: linesOf(stocks[warehouse] ?? []),
});

// nextCountNo is the next OP number of this month after every number given.
export function nextCountNo(nos: readonly string[]): string {
  const top = nos.filter((n) => n.startsWith('OP-2612-')).reduce((m, n) => Math.max(m, Number(n.slice(-2)) || 0), 0);
  return `OP-2612-${String(top + 1).padStart(2, '0')}`;
}

export const diffOf = (l: CountLine) => (l.counted === null ? null : l.counted - l.system);

export type LineState = 'todo' | 'diff' | 'match';
export const lineStates: readonly LineState[] = ['todo', 'diff', 'match'];

export function stateOf(l: CountLine): LineState {
  const d = diffOf(l);
  return d === null ? 'todo' : d === 0 ? 'match' : 'diff';
}

export interface Progress extends Record<LineState, number> {
  total: number;
  counted: number;
}

export function progressOf(lines: readonly CountLine[]): Progress {
  const p: Progress = { total: lines.length, counted: 0, todo: 0, diff: 0, match: 0 };
  for (const l of lines) p[stateOf(l)]++;
  p.counted = p.diff + p.match;
  return p;
}

// readCount reads a typed count: digits only, empty as not counted.
export function readCount(text: string): number | null {
  const digits = text.replace(/\D/g, '');
  return digits === '' ? null : Number(digits);
}

// setCounted writes the count of one line (null clears it).
export const setCounted = (c: Count, key: string, counted: number | null): Count => ({
  ...c,
  lines: c.lines.map((l) => (l.key === key ? { ...l, counted } : l)),
});

// findLine reads a scan or a typed code: a batch number first, then a
// medicine's code (its first batch not counted yet, else its first), any case.
export function findLine(lines: readonly CountLine[], code: string): CountLine | undefined {
  const q = code.trim().toLowerCase();
  if (q === '') return undefined;
  const byBatch = lines.find((l) => l.batch.toLowerCase() === q);
  if (byBatch) return byBatch;
  const bySku = lines.filter((l) => l.sku.toLowerCase() === q);
  return bySku.find((l) => l.counted === null) ?? bySku[0];
}

// differences are the counted lines that do not match, with their value at
// the buying price.
export function differences(lines: readonly CountLine[]) {
  return lines
    .filter((l) => stateOf(l) === 'diff')
    .map((l) => ({ line: l, diff: diffOf(l)!, value: diffOf(l)! * medicineOf(l.sku).cost }));
}

export const diffValue = (lines: readonly CountLine[]) => differences(lines).reduce((s, d) => s + d.value, 0);

// applyCount finishes a count: each difference sets its batch to the counted
// number (an emptied batch leaves) and writes a movement; lines not counted
// keep the books' stock. It returns the stock, the movements and the record.
export function applyCount(stocks: Stocks, c: Count) {
  const diffs = differences(c.lines);
  const items = (stocks[c.warehouse] ?? []).map((i) => {
    const mine = diffs.filter((d) => d.line.sku === i.sku);
    if (mine.length === 0) return i;
    const batches = i.batches
      .map((b) => {
        const d = mine.find((x) => x.line.batch === b.no);
        return d ? { ...b, qty: d.line.counted! } : b;
      })
      .filter((b) => b.qty > 0);
    return { ...i, batches };
  });
  const movements: Movement[] = diffs.map(({ line, diff }) => ({
    id: `${c.no}-${line.key}`,
    warehouse: c.warehouse,
    date: today,
    time: now,
    sku: line.sku,
    batch: line.batch,
    kind: 'count',
    qty: diff,
    ref: c.no,
    left: line.counted!,
  }));
  const p = progressOf(c.lines);
  const record: StockCount = {
    no: c.no,
    warehouse: c.warehouse,
    date: today,
    scope: 'all',
    counted: p.counted,
    differences: p.diff,
    by: c.by,
  };
  return { stocks: { ...stocks, [c.warehouse]: items }, movements, record };
}
