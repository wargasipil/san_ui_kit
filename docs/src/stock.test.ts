import { describe, expect, it } from 'vitest';
import { batchRows, disposeBatch, inQuick, quickCounts } from './examples/apotek-sehat/inventory/stock/batches';
import {
  applyCount,
  diffOf,
  findLine,
  linesOf,
  newCount,
  nextCountNo,
  progressOf,
  readCount,
  runningCount,
  setCounted,
  stateOf,
} from './examples/apotek-sehat/inventory/stock/count';
import { expiryOf, monthsLeft, type Movement, startCounts, startMovements, startStocks } from './examples/apotek-sehat/inventory/stock/data';
import { routeText } from './examples/apotek-sehat/inventory/stock/format';
import { groupOf, inPeriod, noMovementFilter, shownMovements } from './examples/apotek-sehat/inventory/stock/movementFilter';

// The logic of the stock example (docs/src/examples/apotek-sehat/inventory/stock): the batches
// and what needs action, the movements that end at today's stock, and a
// stock count from its lines to the adjusted stock.

const stocks = startStocks();
const movements = startMovements(stocks);
const ymd = (year: number, month: number, day: number) => ({ year, month, day });
const qtyOf = (s: typeof stocks, w: string, sku: string, no: string) =>
  s[w].find((i) => i.sku === sku)?.batches.find((b) => b.no === no)?.qty;

describe('the batches', () => {
  const rows = batchRows(stocks);
  it('counts the chips of the mockup: 14 need action (3 expired, 4 within a month, 7 within three months)', () => {
    const c = quickCounts(rows);
    expect([c.action, c.expired, c.month, c.soon]).toEqual([14, 3, 4, 7]);
    expect(c.all).toBe(rows.length);
    expect(rows.length).toBeGreaterThan(2500);
  });
  it('gives the main warehouse 1,284 batches, the lines of its stock count', () => {
    expect(rows.filter((r) => r.warehouse === 'depan').length).toBe(1284);
    expect(stocks.depan.length).toBe(1284);
  });
  it('lists the nearest expiry first, the expired ones of the mockup on top', () => {
    expect(rows.slice(0, 2).map((r) => `${r.no} ${r.sku}`)).toEqual(['C2512-02 CTM-004', 'B2510-03 PVI-030']);
    expect(rows.slice(0, 14).every((r) => inQuick(r, 'action'))).toBe(true);
    expect(inQuick(rows[14], 'action')).toBe(false);
  });
  it('disposes of a batch: it leaves the stock, a movement says how much', () => {
    const r = rows.find((x) => x.no === 'B2510-03')!;
    const { stocks: next, movement } = disposeBatch(stocks, r);
    expect(qtyOf(next, 'depan', 'PVI-030', 'B2510-03')).toBeUndefined();
    expect(movement).toMatchObject({ kind: 'disposal', qty: -6, left: 0, batch: 'B2510-03', warehouse: 'depan' });
    expect(qtyOf(stocks, 'depan', 'PVI-030', 'B2510-03')).toBe(6);
  });
  it('reads the months left for the badge', () => {
    expect(monthsLeft(ymd(2027, 2, 28))).toBe(2);
    expect(monthsLeft(ymd(2027, 2, 13))).toBe(1);
    expect(expiryOf(ymd(2027, 1, 10))).toBe('month');
  });
});

describe('the movements', () => {
  it('end at the stock of today: the newest movement of a batch leaves what is in stock', () => {
    const seen = new Set<string>();
    for (const m of movements) {
      const key = `${m.warehouse}/${m.sku}/${m.batch}`;
      if (seen.has(key)) continue;
      seen.add(key);
      expect(m.left, key).toBe(qtyOf(stocks, m.warehouse, m.sku, m.batch) ?? 0);
    }
  });
  it('chain: what is left before a movement is what is left after it minus the change', () => {
    const byBatch = new Map<string, Movement[]>();
    for (const m of movements) {
      const key = `${m.warehouse}/${m.sku}/${m.batch}`;
      byBatch.set(key, [...(byBatch.get(key) ?? []), m]);
    }
    for (const list of byBatch.values()) {
      for (let i = 1; i < list.length; i++) expect(list[i].left).toBe(list[i - 1].left - list[i - 1].qty);
      expect(list.every((m) => m.left >= 0)).toBe(true);
    }
  });
  it('starts with the rows of the mockup, the newest first', () => {
    expect(movements[0]).toMatchObject({ sku: 'PCT-500', batch: 'B2512-11', kind: 'sale', qty: -3, left: 40 });
    expect(movements[0].ref).toBe('J-2612-0194');
    expect(movements.find((m) => m.ref === 'PO-2612-009')).toMatchObject({ sku: 'AMX-500', qty: 30 });
    const move = movements.filter((m) => m.ref === 'PS-2612-013');
    expect(move.map((m) => `${m.warehouse} ${m.kind} ${m.qty} ${m.other}`).sort()).toEqual([
      'belakang moveOut -100 depan',
      'depan moveIn 100 belakang',
    ]);
  });
  it('filters by period, type, warehouse and batch', () => {
    const today = shownMovements(movements, 'today', noMovementFilter);
    expect(today.length).toBeGreaterThan(5);
    expect(today.every((m) => inPeriod(m, 'today'))).toBe(true);
    expect(shownMovements(movements, 'all', { ...noMovementFilter, kind: 'move' }).every((m) => groupOf(m.kind) === 'move')).toBe(
      true,
    );
    expect(shownMovements(movements, 'all', { ...noMovementFilter, batch: 'B2512-11' }).length).toBe(5);
    expect(shownMovements(movements, 'all', { ...noMovementFilter, warehouse: 'belakang', kind: 'sale' })).toEqual([]);
  });
  it('says a move once: "Gudang belakang → depan"', () => {
    expect(routeText('belakang', 'depan')).toBe('Gudang belakang → depan');
    expect(routeText('belakang', 'bekasi')).toBe('Gudang belakang → Cabang Bekasi');
  });
});

describe('a stock count', () => {
  const running = runningCount(stocks);
  it('runs in the main warehouse: 806 of 1,284 counted, 12 differences', () => {
    expect(progressOf(running.lines)).toEqual({ total: 1284, counted: 806, todo: 478, diff: 12, match: 794 });
    expect(running.lines.slice(0, 3).map((l) => `${l.sku} ${l.batch} ${l.system} ${l.counted}`)).toEqual([
      'PCT-500 B2512-11 40 null',
      'PCT-500 B2606-11 100 null',
      'AMX-500 A2603-07 32 null',
    ]);
  });
  it('finds a scan by batch number, then by medicine code, in any case', () => {
    expect(findLine(running.lines, ' a2603-07 ')?.sku).toBe('AMX-500');
    expect(findLine(running.lines, 'pct-500')?.batch).toBe('B2512-11');
    expect(findLine(running.lines, 'nothing')).toBeUndefined();
    expect(findLine(running.lines, '')).toBeUndefined();
  });
  it('shows the difference as it is typed', () => {
    const c = setCounted(running, 'AMX-500/A2603-07', 30);
    const line = c.lines.find((l) => l.batch === 'A2603-07')!;
    expect([diffOf(line), stateOf(line)]).toEqual([-2, 'diff']);
    expect(stateOf(setCounted(c, 'AMX-500/A2603-07', 32).lines[2])).toBe('match');
    expect(stateOf(setCounted(c, 'AMX-500/A2603-07', null).lines[2])).toBe('todo');
    expect([readCount('1.284'), readCount(''), readCount('x')]).toEqual([1284, null, null]);
  });
  it('adjusts the stock to the count and writes a movement per difference', () => {
    const c = setCounted(running, 'AMX-500/A2603-07', 30);
    const { stocks: next, movements: made, record } = applyCount(stocks, c);
    expect(qtyOf(next, 'depan', 'AMX-500', 'A2603-07')).toBe(30);
    expect(made.length).toBe(13);
    expect(made.find((m) => m.batch === 'A2603-07')).toMatchObject({ kind: 'count', qty: -2, left: 30, ref: 'OP-2612-02' });
    expect(record).toMatchObject({ no: 'OP-2612-02', counted: 807, differences: 13, warehouse: 'depan' });
    // the lines not counted keep their stock
    expect(qtyOf(next, 'depan', 'PCT-500', 'B2512-11')).toBe(40);
    expect(qtyOf(stocks, 'depan', 'AMX-500', 'A2603-07')).toBe(32);
  });
  it('numbers and starts a new count', () => {
    expect(nextCountNo([running.no, ...startCounts.map((c) => c.no)])).toBe('OP-2612-03');
    const c = newCount(stocks, 'belakang', 'OP-2612-03', 'Rina');
    expect(c.lines.length).toBe(linesOf(stocks.belakang).length);
    expect(progressOf(c.lines).todo).toBe(c.lines.length);
    expect(new Set(c.lines.map((l) => l.shelf[0]))).toEqual(new Set(['A', 'B', 'C', 'D']));
  });
});
