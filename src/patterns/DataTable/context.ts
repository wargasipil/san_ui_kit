import { createContext, type ReactNode, useContext } from 'react';
import type { Texts } from '../../i18n/context';
import type { LoadingView } from '../../loading';
import type { useSlotStyles } from '../../theme/recipe';
import type { dataTableRecipe } from './DataTable.recipe';
import type { RowKey, SortState, SortValue } from './logic';
import type { dataTableTexts } from './texts';
import type { AnyColumn, DataTableSurfaceKind } from './types';
import type { TreeRowView } from './useTreeState';

// The state DataTable.Root shares with its parts, and small column helpers
// the parts share.

export type DataTableStyles = ReturnType<typeof useSlotStyles<typeof dataTableRecipe>>;

export interface DataTableState {
  rows: readonly unknown[];
  columns: readonly AnyColumn[];
  rowKey(row: unknown): RowKey;
  searchable: boolean;
  query: string;
  setQuery(query: string): void;
  sort: SortState | null;
  toggleSort(key: string): void;
  sortedCount: number;
  page: number;
  setPage(page: number): void;
  pageSize: number;
  pageRows: unknown[];
  pageKeys: RowKey[];
  // pageGroups is the group of each row of the page, and groupLabel the
  // heading of a group; both are set only when the table has `groups`.
  pageGroups?: string[];
  groupLabel?(group: string): ReactNode;
  // pageTree is each page row's place in the tree (depth, children, open)
  // and toggleOpen folds a parent open or closed; set only with `tree`.
  pageTree?: TreeRowView[];
  toggleOpen(key: RowKey): void;
  selectable: boolean;
  selected: ReadonlySet<RowKey>;
  setSelected(next: ReadonlySet<RowKey>): void;
  canDeleteSelected: boolean;
  canDeleteAll: boolean;
  ask(what: 'selected' | 'all'): void;
  loading: boolean;
  // load is what the loading rules show now (useLoadingState of `loading`).
  load: LoadingView;
  onRowClick?(row: unknown): void;
  label?: string;
  size: 'sm' | 'md' | 'lg';
  // view is what shows now: the table or the cards.
  view: 'table' | 'cards';
  // filterSheet is true while a DataTable.FilterSheet shows (phones): the
  // cards then leave sorting to the sheet and draw no sort menu.
  filterSheet: boolean;
  setFilterSheet(on: boolean): void;
  texts: Texts<keyof typeof dataTableTexts>;
  styles: DataTableStyles;
}

export const DataTableContext = createContext<DataTableState | null>(null);

// DataTableSurfaceContext is the surface a DataTable takes when its `surface`
// is not set: 'card' on a page, 'plain' inside a white box (DataTableSurface).
export const DataTableSurfaceContext = createContext<DataTableSurfaceKind>('card');

// useDataTable gives a custom part the table's state (rows, sort, page, selection).
export function useDataTable(): DataTableState {
  const ctx = useContext(DataTableContext);
  if (!ctx) throw new Error('DataTable parts must be inside <DataTable.Root>');
  return ctx;
}

export const isSortable = (c: AnyColumn) => c.sortable ?? c.value !== undefined;
export const isDescFirst = (c: AnyColumn | undefined) => c?.descFirst ?? c?.numeric ?? false;

// SortOption is one column a list can be sorted by, as the sort menu and the
// phone's filter sheet show it.
export interface SortOption {
  key: string;
  label: string;
  // active: the list is sorted by this column now; desc: in which direction.
  active: boolean;
  desc: boolean;
}

// sortOptions lists the sortable columns with the current sort marked. A
// column without a name (header '', used to hide its label on a phone card)
// is left out: a sort option needs a name to read.
export function sortOptions(columns: readonly AnyColumn[], sort: SortState | null): SortOption[] {
  return columns.filter((c) => isSortable(c) && c.header.trim() !== '').map((c) => ({
    key: c.key,
    label: c.header,
    active: sort?.key === c.key,
    desc: sort?.key === c.key ? sort.desc : false,
  }));
}

// cellOf is what a column shows for a row: its cell, or its value as text.
export function cellOf(c: AnyColumn, row: unknown): ReactNode {
  if (c.cell) return c.cell(row);
  const v: SortValue = c.value?.(row);
  if (v == null) return '';
  if (v instanceof Date) return v.toLocaleString();
  return String(v);
}

// nameOf names a row in labels (a tree row's open/close button): the value of
// the first column that has one, as text.
export function nameOf(columns: readonly AnyColumn[], row: unknown): string {
  const v: SortValue = columns.find((c) => c.value)?.value?.(row);
  if (v == null) return '';
  return v instanceof Date ? v.toLocaleString() : String(v);
}
