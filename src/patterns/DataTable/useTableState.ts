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
  groupRows,
  nextSort,
  paginate,
  pruneSelection,
  type RowKey,
  type SortState,
  sortRows,
} from './logic';
import { dataTableTexts } from './texts';
import { topLevelCount } from './tree';
import type { AnyColumn, DataTableOwnProps } from './types';
import { layoutTree, treePage, treeSearch, useShapeWarning, useTreeOpen } from './useTreeState';

export type TableStateProps<T, K extends string> = Omit<DataTableOwnProps<T, K>, 'children' | 'ref'>;

// useTableState holds DataTable.Root's state: sort, page, query and selection
// (each controlled or not), the rows of the current page, the view (table or
// cards) and which delete is being confirmed. With `tree`, the rows nest
// under their parents (useTreeState.ts) and a page counts top-level rows.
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
  groups: groupsProp,
  tree,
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
  const [filterSheet, setFilterSheet] = useState(false);

  useShapeWarning(groupsProp, tree);
  const groups = tree ? undefined : groupsProp;
  const treeOpen = useTreeOpen(rows, rowKey, tree);
  const searching = search !== undefined && query.trim() !== '';

  const value = useCallback((row: T, key: K) => byKey.get(key)?.value?.(row), [byKey]);
  const filtered = useMemo(
    () => (tree ? treeSearch(rows, rowKey, tree, query, search) : filterRows(rows, query, search)),
    [rows, rowKey, tree, query, search],
  );
  const sorted = useMemo(() => {
    const byValue = sortRows(filtered, sort, value);
    return groups ? groupRows(byValue, groups.of, groups.order) : byValue;
  }, [filtered, sort, value, groups]);
  // A tree's pages count top-level rows, so a parent never splits from its children.
  const shownTree = useMemo(
    () => (tree ? layoutTree(sorted, rowKey, tree, treeOpen.open, searching) : undefined),
    [tree, sorted, rowKey, treeOpen.open, searching],
  );
  const total = shownTree ? topLevelCount(shownTree) : sorted.length;
  const current = clampPage(page, total, pageSize);
  const arranged = useMemo(
    () => (shownTree ? treePage(shownTree, current, pageSize, treeOpen.open, searching) : undefined),
    [shownTree, current, pageSize, treeOpen.open, searching],
  );
  const pageRows = useMemo(
    () => arranged?.rows ?? paginate(sorted, current, pageSize),
    [arranged, sorted, current, pageSize],
  );
  const pageKeys = useMemo(() => pageRows.map(rowKey), [pageRows, rowKey]);
  const pageGroups = useMemo(() => (groups ? pageRows.map(groups.of) : undefined), [pageRows, groups]);
  const groupLabel = useMemo(() => {
    if (!groups) return undefined;
    return (group: string) => groups.label?.(group, sorted.filter((r) => groups.of(r) === group)) ?? group;
  }, [groups, sorted]);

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
    sortedCount: total,
    page: current,
    setPage,
    pageSize,
    pageRows,
    pageKeys,
    pageGroups,
    groupLabel,
    pageTree: arranged?.view,
    toggleOpen: treeOpen.toggle,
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
    filterSheet,
    setFilterSheet,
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
