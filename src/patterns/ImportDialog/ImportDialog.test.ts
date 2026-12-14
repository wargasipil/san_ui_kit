import { describe, expect, it } from 'vitest';
import {
  acceptsFile,
  canClose,
  chipOrder,
  chipRows,
  errorMessage,
  errorRows,
  importable,
  importCounts,
  isEmptyValue,
  nounText,
  rowsToImport,
  startChip,
  stepNumber,
} from './logic';
import type { ImportRow, ImportRowStatus } from './types';

const row = (line: number, status: ImportRowStatus): ImportRow => ({ line, status, values: {} });
// 51 rows as in the docs example: 40 new, 8 updates, 3 wrong.
const rows: ImportRow[] = [
  row(2, 'new'),
  row(3, 'update'),
  row(4, 'error'),
  row(5, 'error'),
  ...Array.from({ length: 39 }, (_, i) => row(6 + i, 'new')),
  ...Array.from({ length: 7 }, (_, i) => row(45 + i, 'update')),
  row(52, 'error'),
];

describe('ImportDialog counts', () => {
  it('counts every status and all rows', () => {
    expect(importCounts(rows)).toEqual({ all: 51, new: 40, update: 8, error: 3 });
    expect(importable(importCounts(rows))).toBe(48);
  });
  it('imports the new and changed rows only, and lists the wrong ones', () => {
    expect(rowsToImport(rows)).toHaveLength(48);
    expect(rowsToImport(rows).some((r) => r.status === 'error')).toBe(false);
    expect(errorRows(rows).map((r) => r.line)).toEqual([4, 5, 52]);
  });
});

describe('ImportDialog chips', () => {
  it('a chip shows its rows in the file order', () => {
    expect(chipRows(rows, 'all')).toHaveLength(51);
    expect(chipRows(rows, 'error').map((r) => r.line)).toEqual([4, 5, 52]);
    expect(chipRows(rows, 'update')[0].line).toBe(3);
  });
  it('desktop: All, New, Update, Errors; phones: Errors first', () => {
    const counts = importCounts(rows);
    expect(chipOrder(counts, false)).toEqual(['all', 'new', 'update', 'error']);
    expect(chipOrder(counts, true)).toEqual(['error', 'all', 'new', 'update']);
  });
  it('no Errors chip when every row is fine', () => {
    const counts = importCounts(rows.filter((r) => r.status !== 'error'));
    expect(chipOrder(counts, true)).toEqual(['all', 'new', 'update']);
    expect(startChip(counts, true)).toBe('all');
  });
  it('phones open on Errors when some rows are wrong; desktop on All', () => {
    expect(startChip(importCounts(rows), true)).toBe('error');
    expect(startChip(importCounts(rows), false)).toBe('all');
  });
});

describe('ImportDialog texts and files', () => {
  it('the noun follows the count', () => {
    expect(nounText({ one: 'medicine', other: 'medicines' }, 48)).toBe('medicines');
    expect(nounText({ one: 'medicine', other: 'medicines' }, 1)).toBe('medicine');
    expect(nounText((n) => (n === 1 ? 'obat' : 'obat'), 48)).toBe('obat');
    expect(nounText(undefined, 3)).toBeNull();
  });
  it('steps count from 1', () => {
    expect(stepNumber('pick')).toBe(1);
    expect(stepNumber('check')).toBe(2);
    expect(stepNumber('done')).toBe(3);
  });
  it('checks a dropped file against the accept list', () => {
    expect(acceptsFile({ name: 'daftar-obat.CSV', type: '' }, '.csv,.xlsx')).toBe(true);
    expect(acceptsFile({ name: 'obat.xlsx', type: '' }, '.csv, .xlsx')).toBe(true);
    expect(acceptsFile({ name: 'photo.png', type: 'image/png' }, '.csv,.xlsx')).toBe(false);
    expect(acceptsFile({ name: 'photo.png', type: 'image/png' }, 'image/*')).toBe(true);
    expect(acceptsFile({ name: 'x.txt', type: 'text/csv' }, 'text/csv')).toBe(true);
    expect(acceptsFile({ name: 'anything.bin', type: '' }, undefined)).toBe(true);
  });
  it('empty cells, errors and closing', () => {
    expect(isEmptyValue('')).toBe(true);
    expect(isEmptyValue('  ')).toBe(true);
    expect(isEmptyValue(null)).toBe(true);
    expect(isEmptyValue(0)).toBe(false);
    expect(isEmptyValue('PCT-500')).toBe(false);
    expect(errorMessage(new Error('Only CSV'))).toBe('Only CSV');
    expect(errorMessage(new Error(''))).toBeNull();
    expect(errorMessage('bad')).toBe('bad');
    expect(errorMessage(42)).toBeNull();
    expect(canClose(false)).toBe(true);
    expect(canClose(true)).toBe(false);
  });
});
