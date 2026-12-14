import { describe, expect, it } from 'vitest';
import { en } from '../../i18n/en';
import { id } from '../../i18n/id';
import { type AnyColumn } from './types';
import { sortOptions } from './context';
import { filterSheetTexts } from './texts';

// The pure side of DataTable.FilterSheet: the sort options it lists (shared
// with SortMenu) and its texts.

const columns: AnyColumn[] = [
  { key: 'name', header: 'Name', value: (r) => String(r) },
  { key: 'status', header: 'Status', cell: () => null },
  { key: 'total', header: 'Total', numeric: true, value: () => 1 },
  { key: 'note', header: 'Note', value: () => '', sortable: false },
  { key: 'icon', header: 'Icon', cell: () => null, sortable: true },
];

describe('sortOptions', () => {
  it('lists the sortable columns in order, none active without a sort', () => {
    expect(sortOptions(columns, null)).toEqual([
      { key: 'name', label: 'Name', active: false, desc: false },
      { key: 'total', label: 'Total', active: false, desc: false },
      { key: 'icon', label: 'Icon', active: false, desc: false },
    ]);
  });
  it('marks the sorted column and its direction', () => {
    const opts = sortOptions(columns, { key: 'total', desc: true });
    expect(opts.filter((o) => o.active)).toEqual([{ key: 'total', label: 'Total', active: true, desc: true }]);
    expect(opts.find((o) => o.key === 'name')?.desc).toBe(false);
  });
  it('leaves out a sortable column without a name', () => {
    expect(sortOptions([{ key: 'a', header: ' ', value: () => 1 }], null)).toEqual([]);
  });
  it('gives nothing when no column sorts', () => {
    expect(sortOptions([{ key: 'a', header: 'A', cell: () => null }], null)).toEqual([]);
  });
});

describe('filterSheetTexts', () => {
  it('has every text in English and Indonesian', () => {
    for (const key of Object.values(filterSheetTexts)) {
      expect(en[key], key).toBeTruthy();
      expect(id[key], key).toBeTruthy();
    }
    expect(id['table.filterSort']).toBe('Filter dan urutkan');
    expect(id['table.filterSortTitle']).toBe('Filter & urutkan');
    expect(en['table.filterSort']).toBe('Filter and sort');
  });
});
