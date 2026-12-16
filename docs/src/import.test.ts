import { describe, expect, it } from 'vitest';
import { checkRows, keyOf, numberOf, readRows } from './examples/apotek-sehat/inventory/import/check';
import { parseCsv, toCsv } from './examples/apotek-sehat/inventory/import/csv';
import { startRecords } from './examples/apotek-sehat/inventory/import/data';
import { type FieldId, importKinds, kindSpecs } from './examples/apotek-sehat/inventory/import/kinds';
import { messages } from './examples/apotek-sehat/inventory/import/messages';
import { sampleCsv, templateCsv } from './examples/apotek-sehat/inventory/import/samples';
import { applyImport } from './examples/apotek-sehat/inventory/import/store';
import { aliases, cellText } from './examples/apotek-sehat/inventory/import/texts';

// The logic of the Import example (docs/src/examples/apotek-sehat/inventory/import): the tiny CSV
// reader, the checks that make a row new, an update or wrong, the samples
// behind "Use the sample file" and saving an import in memory.

const names = (lang: 'en' | 'id') =>
  Object.fromEntries(Object.keys(aliases()).map((id) => [id, messages[lang][`imp.h.${id as FieldId}`]])) as Record<
    FieldId,
    string
  >;
const id = names('id');

const check = (kind: (typeof importKinds)[number], csv: string, records = startRecords()) => {
  const read = readRows(kindSpecs[kind], parseCsv(csv), aliases());
  return { read, rows: checkRows(kindSpecs[kind], read.rows, records, id) };
};

describe('the CSV reader', () => {
  it('reads quoted cells, doubled quotes, CRLF and skips empty lines', () => {
    const t = parseCsv('\uFEFFSKU, Nama ,harga\r\nPCT-500,"Paracetamol, 500 mg",7000\r\n\r\n"AMX-500","Say ""hi""",13.000\n');
    expect(t.header).toEqual(['sku', 'nama', 'harga']);
    expect(t.rows).toEqual([
      { line: 2, cells: ['PCT-500', 'Paracetamol, 500 mg', '7000'] },
      { line: 4, cells: ['AMX-500', 'Say "hi"', '13.000'] },
    ]);
  });
  it('writes what it reads back', () => {
    const text = toCsv(['a', 'b'], [['x, y', 'say "no"'], [1, 2]]);
    expect(text).toBe('a,b\n"x, y","say ""no"""\n1,2\n');
    expect(parseCsv(text).rows.map((r) => r.cells)).toEqual([
      ['x, y', 'say "no"'],
      ['1', '2'],
    ]);
  });
});

describe('checking a file', () => {
  it('gives the products sample the counts of the mockup: 40 new, 8 updates, 4 wrong', () => {
    const { rows } = check('products', sampleCsv('products', id));
    const count = (s: string) => rows.filter((r) => r.status === s).length;
    expect([rows.length, count('new'), count('update'), count('error')]).toEqual([52, 40, 8, 4]);
    expect(rows.slice(0, 4).map((r) => `${r.line} ${r.status} ${r.problem?.key ?? r.changed?.join('+')}`)).toEqual([
      '2 update price',
      '3 update price',
      '4 error imp.err.number',
      '5 error imp.err.empty',
    ]);
  });
  it('names the problems: unknown unit, a SKU twice', () => {
    const { rows } = check('products', sampleCsv('products', id));
    const wrong = rows.filter((r) => r.status === 'error').map((r) => [r.line, r.problem]);
    expect(wrong).toEqual([
      [4, { key: 'imp.err.number', vars: { col: 'harga' } }],
      [5, { key: 'imp.err.empty', vars: { col: 'sku' } }],
      [30, { key: 'imp.err.unit', vars: { value: 'pcs' } }],
      [53, { key: 'imp.err.twice', vars: { line: 6 } }],
    ]);
  });
  it('accepts the English header as well, and reports missing required columns', () => {
    expect(check('products', sampleCsv('products', names('en'))).rows).toHaveLength(52);
    expect(check('products', 'sku,nama\nPCT-500,Paracetamol\n').read.missing).toEqual(['unit', 'price']);
  });
  it('checks stock against the shop’s medicines and warehouses', () => {
    const { rows } = check('stock', sampleCsv('stock', id));
    expect(rows.map((r) => r.problem?.key ?? r.status)).toEqual([
      'update',
      'update',
      'new',
      'new',
      'new',
      'imp.err.sku',
      'imp.err.warehouse',
      'imp.err.number',
      'imp.err.twice',
    ]);
  });
  it('checks customers by phone and suppliers by code', () => {
    expect(check('customers', sampleCsv('customers', id)).rows.map((r) => r.problem?.key ?? r.status)).toEqual([
      'update',
      'new',
      'new',
      'new',
      'imp.err.phone',
      'imp.err.empty',
      'imp.err.twice',
    ]);
    expect(check('suppliers', sampleCsv('suppliers', id)).rows.map((r) => r.problem?.key ?? r.status)).toEqual([
      'update',
      'new',
      'new',
      'imp.err.number',
      'imp.err.empty',
    ]);
  });
  it('makes every template a file without a wrong row', () => {
    for (const kind of importKinds) {
      const { read, rows } = check(kind, templateCsv(kind, id));
      expect(read.missing, kind).toEqual([]);
      expect(rows.filter((r) => r.status === 'error'), kind).toEqual([]);
    }
  });
  it('reads numbers with thousands dots and shows prices as money', () => {
    expect(numberOf('13.000')).toBe(13000);
    expect(cellText('price', '7000', 'id')).toBe('Rp 7.000');
    expect(cellText('price', '9.5OO', 'id')).toBe('Rp 9.5OO');
    expect(cellText('price', '', 'id')).toBe('');
  });
});

describe('saving an import', () => {
  it('adds the new rows first, updates by key and skips the wrong ones', () => {
    const records = startRecords();
    const { rows } = check('products', sampleCsv('products', id), records);
    const done = applyImport(records, kindSpecs.products, rows);
    expect([done.created, done.updated]).toEqual([40, 8]);
    const list = done.records.products;
    expect(list).toHaveLength(12 + 40);
    expect(list[0]).toMatchObject({ mark: 'new', values: { sku: 'CTZ-010' } });
    expect(list.find((r) => r.values.sku === 'PCT-500')).toEqual({
      mark: 'update',
      values: { sku: 'PCT-500', name: 'Paracetamol 500 mg', unit: 'strip', price: '7000' },
    });
  });
  it('turns the same file a second time into updates only', () => {
    const first = startRecords();
    const once = applyImport(first, kindSpecs.products, check('products', sampleCsv('products', id), first).rows);
    const again = check('products', sampleCsv('products', id), once.records).rows;
    expect(again.filter((r) => r.status === 'new')).toEqual([]);
    expect(applyImport(once.records, kindSpecs.products, again).records.products).toHaveLength(52);
  });
  it('matches keys without minding case or spaces', () => {
    expect(keyOf(kindSpecs.stock, { sku: ' pct-500', warehouse: 'Depan ' })).toBe('PCT-500|DEPAN');
  });
});
