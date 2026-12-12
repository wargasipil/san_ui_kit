import { useControllableState, useMediaQuery } from '@chakra-ui/react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTexts } from '../../i18n/context';
import { useLoadingState } from '../../loading';
import { useSlotStyles } from '../../theme/recipe';
import { type DataTableState, isDescFirst } from './context';
import type { dataTableRecipe } from './DataTable.recipe';
import {
  clampPage,
  filterRows,
  nextSort,
  paginate,
  pruneSelection,
  type RowKey,
  type SortState,
  sortRows,
} from './logic';
import { dataTableTexts } from './texts';
import type { AnyColumn, DataTableOwnProps } from './types';

export type TableStateProps<T, K extends string> = Omit<DataTableOwnProps<T, K>, 'children' | 'ref'>;

// useTableState holds DataTable.Root's state: sort, page, query and selection
// (each controlled or not), the rows of the current page, the view (table or
// cards) and which delete is being confirmed.
export function useTableState<T, K extends string>({
  rows,
  columns,
  rowKey,
  sort: sortProp,
  defaultSort,
  onSortChange,
  page: pageProp,
  defaultPage = 1,
  onPageChange,
  pageSize = 40,
  search,
  query: queryProp,
  defaultQuery = '',
  onQueryChange,
  selectable = false,
  selection,
  defaultSelection,
  onSelectionChange,
  onDeleteSelected,
  onDeleteAll,
  loading = false,
  onRowClick,
  label,
  size = 'sm',
  view = 'auto',
  translations,
}: TableStateProps<T, K>) {
  const texts = useTexts(dataTableTexts, translations);
  const [wide] = useMediaQuery(['(min-width: 48em)'], { ssr: false });
  const shown = view === 'auto' ? (wide ? 'table' : 'cards') : view;
  const styles = useSlotStyles<typeof dataTableRecipe>('sanDataTable', { size });
  const load = useLoadingState(loading);
  const byKey = useMemo(() => new Map(columns.map((c) => [c.key, c])), [columns]);

  const [sort, setSort] = useControllableState<SortState<K> | null>({
    value: sortProp,
    defaultValue: () =>
      defaultSort
        ? { key: defaultSort.key, desc: defaultSort.desc ?? isDescFirst(byKey.get(defaultSort.key) as AnyColumn) }
        : null,
    onChange: (next) => onSortChange?.({ sort: next }),
  });
  const [page, setPage] = useControllableState({
    value: pageProp,
    defaultValue: defaultPage,
    onChange: (next) => onPageChange?.({ page: next }),
  });
  const [query, setQueryState] = useControllableState({
    value: queryProp,
    defaultValue: defaultQuery,
    onChange: (next) => onQueryChange?.({ query: next }),
  });
  const [selectionList, setSelectionList] = useControllableState<readonly RowKey[]>({
    value: selection,
    defaultValue: () => [...(defaultSelection ?? [])],
    onChange: (next) => onSelectionChange?.({ selection: [...next] }),
  });
  const selected = useMemo<ReadonlySet<RowKey>>(() => new Set(selectionList), [selectionList]);
  const setSelected = useCallback((next: ReadonlySet<RowKey>) => setSelectionList([...next]), [setSelectionList]);
  const [asking, setAsking] = useState<'selected' | 'all' | null>(null);

  const value = useCallback((row: T, key: K) => byKey.get(key)?.value?.(row), [byKey]);
  const filtered = useMemo(() => filterRows(rows, query, search), [rows, query, search]);
  const sorted = useMemo(() => sortRows(filtered, sort, value), [filtered, sort, value]);
  const current = clampPage(page, sorted.length, pageSize);
  const pageRows = useMemo(() => paginate(sorted, current, pageSize), [sorted, current, pageSize]);
  const pageKeys = useMemo(() => pageRows.map(rowKey), [pageRows, rowKey]);

  // Rows deleted elsewhere leave the selection.
  useEffect(() => {
    const pruned = pruneSelection(selected, rows.map(rowKey));
    if (pruned !== selected) setSelected(pruned);
  }, [rows, rowKey, selected, setSelected]);

  const state: DataTableState = {
    rows,
    columns: columns as readonly AnyColumn[],
    rowKey: rowKey as (row: unknown) => RowKey,
    searchable: search !== undefined,
    query,
    setQuery: (next) => {
      setQueryState(next);
      setPage(1);
    },
    sort,
    toggleSort: (key) => {
      setSort(nextSort(sort, key as K, isDescFirst(byKey.get(key as K) as AnyColumn)));
      setPage(1);
    },
    sortedCount: sorted.length,
    page: current,
    setPage,
    pageSize,
    pageRows,
    pageKeys,
    selectable,
    selected,
    setSelected,
    canDeleteSelected: selectable && onDeleteSelected !== undefined,
    canDeleteAll: onDeleteAll !== undefined,
    ask: setAsking,
    loading,
    load,
    onRowClick: onRowClick as ((row: unknown) => void) | undefined,
    label,
    size,
    view: shown,
    texts,
    styles,
  };

  // confirmDelete runs the delete being confirmed, then clears the selection.
  const confirmDelete = async () => {
    if (asking === 'all') await onDeleteAll?.();
    else await onDeleteSelected?.([...selected], rows.filter((r) => selected.has(rowKey(r))));
    setSelected(new Set());
  };

  return { state, asking, setAsking, confirmDelete };
}
