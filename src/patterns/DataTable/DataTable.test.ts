import { describe, expect, it } from 'vitest';
import {
  type CardRole,
  cardRoles,
  clampPage,
  compareValues,
  filterRows,
  groupRows,
  groupStarts,
  nextSort,
  pageCount,
  pageRange,
  pageSelection,
  paginate,
  pruneSelection,
  sortRows,
  textMatch,
  togglePage,
  toggleRow,
} from './logic';

type Row = { id: number; name: string; amount: number | null };
const rows: Row[] = [
  { id: 1, name: 'run 10', amount: 50 },
  { id: 2, name: 'run 2', amount: null },
  { id: 3, name: 'Run 1', amount: 300 },
  { id: 4, name: 'run 3', amount: 50 },
];
const value = (r: Row, k: 'name' | 'amount') => r[k];

describe('compareValues', () => {
  it('orders text naturally and case-insensitively', () => {
    expect(['run 10', 'run 2', 'Run 1'].sort(compareValues)).toEqual(['Run 1', 'run 2', 'run 10']);
  });
  it('orders numbers, dates and bigints numerically', () => {
    expect(compareValues(2, 10)).toBeLessThan(0);
    expect(compareValues(new Date(2026, 0, 2), new Date(2026, 0, 1))).toBeGreaterThan(0);
    expect(compareValues(5n, 3n)).toBeGreaterThan(0);
  });
  it('puts empty values last', () => {
    expect(compareValues(null, 1)).toBe(1);
    expect(compareValues(1, Number.NaN)).toBe(-1);
    expect(compareValues(undefined, null)).toBe(0);
  });
});

describe('sortRows', () => {
  it('sorts ascending and descending, stable for equal values', () => {
    expect(sortRows(rows, { key: 'name', desc: false }, value).map((r) => r.id)).toEqual([3, 2, 4, 1]);
    expect(sortRows(rows, { key: 'amount', desc: true }, value).map((r) => r.id)).toEqual([3, 1, 4, 2]);
    expect(sortRows(rows, { key: 'amount', desc: false }, value).map((r) => r.id)).toEqual([1, 4, 3, 2]);
  });
  it('keeps empty values at the end in both directions', () => {
    expect(sortRows(rows, { key: 'amount', desc: true }, value).at(-1)?.id).toBe(2);
    expect(sortRows(rows, { key: 'amount', desc: false }, value).at(-1)?.id).toBe(2);
  });
  it('returns a copy and leaves the input untouched', () => {
    const before = rows.map((r) => r.id);
    const out = sortRows(rows, null, value);
    expect(out).not.toBe(rows);
    expect(rows.map((r) => r.id)).toEqual(before);
  });
});

describe('nextSort', () => {
  it('starts a numeric column largest first and a text column A to Z', () => {
    expect(nextSort({ key: 'name', desc: false }, 'amount', true)).toEqual({ key: 'amount', desc: true });
    expect(nextSort({ key: 'amount', desc: true }, 'name', false)).toEqual({ key: 'name', desc: false });
    expect(nextSort(null, 'amount', true)).toEqual({ key: 'amount', desc: true });
  });
  it('flips on a second click on the same column', () => {
    expect(nextSort({ key: 'amount', desc: true }, 'amount', true)).toEqual({ key: 'amount', desc: false });
    expect(nextSort({ key: 'amount', desc: false }, 'amount', true)).toEqual({ key: 'amount', desc: true });
  });
});

describe('filterRows and textMatch', () => {
  const match = textMatch<Row>((r) => [r.name, r.amount]);
  it('keeps all rows for an empty query', () => {
    expect(filterRows(rows, '  ', match)).toHaveLength(4);
  });
  it('needs every word, any case', () => {
    expect(filterRows(rows, 'RUN 1', match).map((r) => r.id)).toEqual([1, 3]);
    expect(filterRows(rows, '300', match).map((r) => r.id)).toEqual([3]);
    expect(filterRows(rows, 'run zzz', match)).toEqual([]);
  });
});

describe('pagination', () => {
  const many = Array.from({ length: 95 }, (_, i) => i + 1);
  it('counts pages with at least one', () => {
    expect(pageCount(0, 40)).toBe(1);
    expect(pageCount(40, 40)).toBe(1);
    expect(pageCount(95, 40)).toBe(3);
  });
  it('slices a page and clamps past the end', () => {
    expect(paginate(many, 1, 40)).toHaveLength(40);
    expect(paginate(many, 3, 40)).toEqual(many.slice(80));
    expect(paginate(many, 9, 40)).toEqual(many.slice(80));
    expect(clampPage(0, 95, 40)).toBe(1);
    expect(clampPage(4, 95, 40)).toBe(3);
  });
  it('gives the shown range', () => {
    expect(pageRange(3, 40, 95)).toEqual({ from: 81, to: 95, total: 95 });
    expect(pageRange(1, 40, 0)).toEqual({ from: 0, to: 0, total: 0 });
  });
});

describe('selection', () => {
  it('selects the page, then clears it, keeping other pages', () => {
    const other = new Set([99]);
    const all = togglePage(other, [1, 2, 3]);
    expect([...all].sort()).toEqual([1, 2, 3, 99]);
    expect(pageSelection(all, [1, 2, 3])).toBe('all');
    const cleared = togglePage(all, [1, 2, 3]);
    expect([...cleared]).toEqual([99]);
  });
  it('a partly selected page becomes fully selected', () => {
    const some = new Set([2]);
    expect(pageSelection(some, [1, 2, 3])).toBe('some');
    expect(pageSelection(togglePage(some, [1, 2, 3]), [1, 2, 3])).toBe('all');
    expect(pageSelection(new Set(), [])).toBe('none');
  });
  it('toggles one row', () => {
    expect([...toggleRow(new Set([1]), 2)]).toEqual([1, 2]);
    expect([...toggleRow(new Set([1, 2]), 1)]).toEqual([2]);
  });
  it('prunes keys of rows that are gone, same set when nothing changed', () => {
    const s = new Set<string | number>(['a', 'b']);
    expect(pruneSelection(s, ['a', 'b', 'c'])).toBe(s);
    expect([...pruneSelection(s, ['b'])]).toEqual(['b']);
  });
});

describe('groupRows and groupStarts', () => {
  type Item = { id: number; kind: string };
  const items: Item[] = [
    { id: 1, kind: 'bank' },
    { id: 2, kind: 'cash' },
    { id: 3, kind: 'wallet' },
    { id: 4, kind: 'bank' },
    { id: 5, kind: 'other' },
    { id: 6, kind: 'cash' },
  ];
  const kind = (r: Item) => r.kind;
  it('puts the groups of `order` first, in that order, keeping the order inside each group', () => {
    expect(groupRows(items, kind, ['cash', 'bank', 'wallet']).map((r) => r.id)).toEqual([2, 6, 1, 4, 3, 5]);
  });
  it('puts groups missing from `order` last, in the order they first appear', () => {
    expect(groupRows(items, kind).map((r) => r.id)).toEqual([1, 4, 2, 6, 3, 5]);
    expect(groupRows(items, kind, ['wallet']).map((r) => r.kind)).toEqual(['wallet', 'bank', 'bank', 'cash', 'cash', 'other']);
  });
  it('drops ordered groups that have no rows', () => {
    expect(groupRows([items[0]], kind, ['cash', 'bank'])).toEqual([items[0]]);
    expect(groupRows([], kind, ['cash'])).toEqual([]);
  });
  it('keeps a sort inside each group', () => {
    const sorted = sortRows(items, { key: 'id', desc: true }, (r, k: 'id') => r[k]);
    expect(groupRows(sorted, kind, ['cash', 'bank']).map((r) => r.id)).toEqual([6, 2, 4, 1, 5, 3]);
  });
  it('marks the first row of each group on a page, and the first row of the page', () => {
    expect(groupStarts(['cash', 'cash', 'bank', 'wallet', 'wallet'])).toEqual([true, false, true, true, false]);
    expect(groupStarts(['bank', 'bank'])).toEqual([true, false]);
    expect(groupStarts([])).toEqual([]);
  });
});

describe('cardRoles', () => {
  const roles = (cols: { key: string; card?: CardRole }[]) =>
    Object.fromEntries(cardRoles(cols));
  it('makes the first column the title and the rest meta by default', () => {
    expect(roles([{ key: 'name' }, { key: 'took' }])).toEqual({ name: 'title', took: 'meta' });
  });
  it('keeps what the columns say', () => {
    expect(roles([{ key: 'id', card: 'hidden' }, { key: 'name', card: 'title' }, { key: 'status', card: 'badge' }])).toEqual(
      { id: 'hidden', name: 'title', status: 'badge' },
    );
  });
  it('keeps the value and action roles, which never become the title', () => {
    expect(roles([{ key: 'total', card: 'value' }, { key: 'pay', card: 'action' }, { key: 'name' }])).toEqual({
      total: 'value',
      pay: 'action',
      name: 'title',
    });
  });
  it('picks the first shown column as title when none is', () => {
    expect(roles([{ key: 'id', card: 'hidden' }, { key: 'status', card: 'badge' }, { key: 'name' }])).toEqual({
      id: 'hidden',
      status: 'badge',
      name: 'title',
    });
  });
});
