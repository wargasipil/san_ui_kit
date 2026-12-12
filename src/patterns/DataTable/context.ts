import { createContext, type ReactNode, useContext } from 'react';
import type { Texts } from '../../i18n/context';
import type { LoadingView } from '../../loading';
import type { useSlotStyles } from '../../theme/recipe';
import type { dataTableRecipe } from './DataTable.recipe';
import type { RowKey, SortState, SortValue } from './logic';
import type { dataTableTexts } from './texts';
import type { AnyColumn } from './types';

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
  texts: Texts<keyof typeof dataTableTexts>;
  styles: DataTableStyles;
}

export const DataTableContext = createContext<DataTableState | null>(null);

// useDataTable gives a custom part the table's state (rows, sort, page, selection).
export function useDataTable(): DataTableState {
  const ctx = useContext(DataTableContext);
  if (!ctx) throw new Error('DataTable parts must be inside <DataTable.Root>');
  return ctx;
}

export const isSortable = (c: AnyColumn) => c.sortable ?? c.value !== undefined;
export const isDescFirst = (c: AnyColumn | undefined) => c?.descFirst ?? c?.numeric ?? false;

// cellOf is what a column shows for a row: its cell, or its value as text.
export function cellOf(c: AnyColumn, row: unknown): ReactNode {
  if (c.cell) return c.cell(row);
  const v: SortValue = c.value?.(row);
  if (v == null) return '';
  if (v instanceof Date) return v.toLocaleString();
  return String(v);
}
