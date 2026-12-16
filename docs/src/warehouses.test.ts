import { describe, expect, it } from 'vitest';
import { type Batch, catalog, startStocks, startWarehouses } from './examples/apotek-sehat/inventory/warehouses/data';
import { checkAdd, readAdd } from './examples/apotek-sehat/inventory/warehouses/form';
import { movesOf, nextMoveNo, startMoves } from './examples/apotek-sehat/inventory/warehouses/history';
import { addLine, changeFrom, findMedicines, readQty, removeLine, setQty } from './examples/apotek-sehat/inventory/warehouses/lines';
import { batchRowsOf, countsOf, expiryOf, stateOf, stockOf } from './examples/apotek-sehat/inventory/warehouses/stock';
import { applyTransfer, available, checkTransfer, pickFefo, type TransferForm } from './examples/apotek-sehat/inventory/warehouses/transfer';
import { idOf } from './examples/apotek-sehat/inventory/warehouses/useWarehouses';

// The logic of the Warehouses example (docs/src/examples/apotek-sehat/inventory/warehouses): the
// made-up stock behind the list and the detail page, the Move stock checks,
// the batches a move takes (first expiry, first out) and the stock after it.

const stocks = startStocks();
const ymd = (year: number, month: number, day: number) => ({ year, month, day });
const b = (no: string, expiry: ReturnType<typeof ymd>, qty: number): Batch => ({ no, expiry, qty });
const form = (extra: Partial<TransferForm>): TransferForm => ({ from: 'belakang', to: 'depan', lines: [], ...extra });

describe('the made-up stock', () => {
  it('gives each warehouse the counts of the mockup', () => {
    const c = Object.fromEntries(startWarehouses.map((w) => [w.id, countsOf(stocks[w.id])]));
    expect([c.depan.kinds, c.depan.attention, c.depan.low, c.depan.out, c.depan.soon]).toEqual([1284, 6, 5, 1, 8]);
    expect([c.belakang.kinds, c.belakang.attention]).toEqual([402, 1]);
    expect([c.bekasi.kinds, c.bekasi.attention]).toEqual([956, 3]);
    for (const w of startWarehouses) expect(c[w.id].value).toBeGreaterThan(10_000_000);
  });
  it('starts the main warehouse with the rows the mockup shows', () => {
    const rows = stocks.depan.slice(0, 3).map((i) => `${i.sku} ${stockOf(i)} ${i.min} ${stateOf(i)}`);
    expect(rows).toEqual(['PCT-500 140 20 ok', 'AMX-500 32 50 low', 'OMP-020 0 10 out']);
  });
  it('keeps the dialog hints of the mockup: 80 strips of Amoxicillin and 24 boxes of Omeprazole behind', () => {
    expect(available(stocks, 'belakang', 'AMX-500')).toBe(80);
    expect(available(stocks, 'belakang', 'OMP-020')).toBe(24);
    expect(available(stocks, null, 'AMX-500')).toBe(0);
  });
  it('has unique codes, and a warehouse lists each medicine once', () => {
    expect(new Set(catalog.map((m) => m.sku)).size).toBe(catalog.length);
    for (const items of Object.values(stocks)) expect(new Set(items.map((i) => i.sku)).size).toBe(items.length);
  });
  it('lists the batches with the nearest expiry first', () => {
    const rows = batchRowsOf(stocks.depan);
    expect(rows[0].no).toBe('C2512-02');
    expect(rows.slice(0, 8).every((r) => expiryOf(r.expiry) !== 'ok')).toBe(true);
    expect(expiryOf(rows[8].expiry)).toBe('ok');
  });
  it('reads an expiry against the fixed day, 14 Dec 2026', () => {
    expect(expiryOf(ymd(2026, 12, 13))).toBe('expired');
    expect(expiryOf(ymd(2027, 1, 13))).toBe('month');
    expect(expiryOf(ymd(2027, 3, 14))).toBe('soon');
    expect(expiryOf(ymd(2027, 3, 15))).toBe('ok');
  });
});

describe('checkTransfer', () => {
  it('asks for both warehouses and at least one medicine', () => {
    expect(checkTransfer({ from: null, to: null, lines: [] }, stocks)).toEqual({
      from: { key: 'wh.err.fromRequired' },
      to: { key: 'wh.err.toRequired' },
      lines: { key: 'wh.err.noLines' },
    });
  });
  it('refuses the same warehouse on both sides', () => {
    expect(checkTransfer(form({ to: 'belakang', lines: [{ sku: 'AMX-500', qty: 1 }] }), stocks)).toEqual({
      to: { key: 'wh.err.same' },
    });
  });
  it('takes a whole number from 1 up to the stock the source has', () => {
    const lines = [
      { sku: 'AMX-500', qty: 30 },
      { sku: 'OMP-020', qty: 25 },
      { sku: 'PCT-500', qty: null },
      { sku: 'CTZ-005-1', qty: 0 },
    ];
    expect(checkTransfer(form({ lines }), stocks).line).toEqual({
      'OMP-020': { key: 'wh.err.over', vars: { n: 24 } },
      'PCT-500': { key: 'wh.err.qty' },
      'CTZ-005-1': { key: 'wh.err.qty' },
    });
    expect(checkTransfer(form({ lines: [{ sku: 'AMX-500', qty: 80 }, { sku: 'OMP-020', qty: 24 }] }), stocks)).toEqual({});
  });
  it('counts a medicine the source does not hold as 0 in stock', () => {
    expect(checkTransfer(form({ from: 'depan', to: 'belakang', lines: [{ sku: 'OMP-020', qty: 1 }] }), stocks).line).toEqual({
      'OMP-020': { key: 'wh.err.over', vars: { n: 0 } },
    });
  });
});

describe('pickFefo', () => {
  const batches = [b('B3', ymd(2027, 9, 30), 50), b('B1', ymd(2027, 1, 31), 30), b('B2', ymd(2027, 1, 31), 10), b('B0', ymd(2026, 12, 31), 0)];
  it('takes the batch that expires first, then the next (the same date by number), skipping empty ones', () => {
    expect(pickFefo(batches, 35)).toEqual({
      picks: [
        { no: 'B1', expiry: ymd(2027, 1, 31), qty: 30 },
        { no: 'B2', expiry: ymd(2027, 1, 31), qty: 5 },
      ],
      short: 0,
    });
  });
  it('says how much it could not cover', () => {
    expect(pickFefo(batches, 100).short).toBe(10);
    expect(pickFefo([], 3)).toEqual({ picks: [], short: 3 });
  });
});

describe('applyTransfer', () => {
  it('moves the picked batches from one warehouse to the other', () => {
    const { stocks: next, moved } = applyTransfer(stocks, 'belakang', 'depan', [
      { sku: 'AMX-500', qty: 40 },
      { sku: 'OMP-020', qty: 10 },
    ]);
    expect(moved.map((m) => m.picks.map((p) => `${p.no}:${p.qty}`).join(','))).toEqual(['A2601-02:30,A2606-04:10', 'O2604-01:10']);
    expect(available(next, 'belakang', 'AMX-500')).toBe(40);
    expect(available(next, 'depan', 'AMX-500')).toBe(72);
    expect(available(next, 'depan', 'OMP-020')).toBe(10);
    // the emptied batch leaves the source; the moved ones keep their number and date in the target
    expect(next.belakang.find((i) => i.sku === 'AMX-500')!.batches.map((x) => x.no)).toEqual(['A2606-04']);
    expect(next.depan.find((i) => i.sku === 'AMX-500')!.batches.map((x) => `${x.no}:${x.qty}`)).toEqual([
      'A2603-07:32',
      'A2601-02:30',
      'A2606-04:10',
    ]);
    // the stocks it was given stay as they were
    expect(available(stocks, 'belakang', 'AMX-500')).toBe(80);
  });
  it('adds a medicine new to the target with the source minimum', () => {
    const sku = stocks.belakang.find((i) => !stocks.bekasi.some((x) => x.sku === i.sku))!.sku;
    const { stocks: next } = applyTransfer(stocks, 'belakang', 'bekasi', [{ sku, qty: 1 }]);
    const item = next.bekasi.find((i) => i.sku === sku)!;
    expect(stockOf(item)).toBe(1);
    expect(item.min).toBe(stocks.belakang.find((i) => i.sku === sku)!.min);
  });
  it('refuses more than the source holds', () => {
    expect(() => applyTransfer(stocks, 'belakang', 'depan', [{ sku: 'OMP-020', qty: 25 }])).toThrow();
  });
});

describe('the lines of the dialog', () => {
  it('finds medicines the source has in stock, a full code (a scan) first, at most five', () => {
    expect(findMedicines(stocks.belakang, 'amoxi', []).map((i) => i.sku)).toEqual(['AMX-500']);
    expect(findMedicines(stocks.belakang, 'amoxi', ['AMX-500'])).toEqual([]);
    expect(findMedicines(stocks.depan, 'omeprazole', [])).toEqual([]);
    expect(findMedicines(stocks.depan, 'pct-500', [])[0].sku).toBe('PCT-500');
    expect(findMedicines(stocks.depan, 'mg', []).length).toBe(5);
    expect(findMedicines(stocks.depan, '  ', [])).toEqual([]);
  });
  it('adds a line once, sets and removes it', () => {
    let f = addLine(form({}), 'AMX-500');
    f = addLine(f, 'AMX-500');
    expect(f.lines).toEqual([{ sku: 'AMX-500', qty: null }]);
    f = setQty(f, 'AMX-500', 30);
    expect(f.lines[0].qty).toBe(30);
    expect(removeLine(f, 'AMX-500').lines).toEqual([]);
  });
  it('reads a typed quantity as digits only', () => {
    expect(readQty('30')).toBe(30);
    expect(readQty('1.000')).toBe(1000);
    expect(readQty('')).toBeNull();
    expect(readQty('-')).toBeNull();
  });
  it('clears the target when it becomes the source', () => {
    expect(changeFrom(form({}), 'depan')).toMatchObject({ from: 'depan', to: null });
    expect(changeFrom(form({}), 'bekasi')).toMatchObject({ from: 'bekasi', to: 'depan' });
  });
});

describe('moves and new warehouses', () => {
  it('numbers the next move after the highest one', () => {
    expect(nextMoveNo(startMoves)).toBe('PS-2612-015');
    expect(nextMoveNo([])).toBe('PS-2612-001');
  });
  it('lists the moves into and out of a warehouse', () => {
    expect(movesOf(startMoves, 'depan').map((m) => m.no)).toEqual(['PS-2612-014', 'PS-2612-013']);
  });
  it('reads the add form and checks its name', () => {
    const data = new FormData();
    data.set('name', '  Gudang atas ');
    data.set('kind', 'reserve');
    expect(readAdd(data)).toEqual({ name: 'Gudang atas', kind: 'reserve', address: '' });
    expect(checkAdd({ name: '', kind: 'store', address: '' }, startWarehouses)).toEqual({ name: { key: 'wh.err.name' } });
    expect(checkAdd({ name: 'gudang DEPAN', kind: 'store', address: '' }, startWarehouses).name).toEqual({
      key: 'wh.err.nameTaken',
      vars: { name: 'Gudang depan' },
    });
    expect(idOf(' Gudang Atas 2 ')).toBe('gudang-atas-2');
  });
});
