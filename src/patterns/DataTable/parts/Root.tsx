import { chakra } from '@chakra-ui/react';
import { DataTableContext } from '../context';
import type { DataTableRootProps } from '../types';
import { useTableState } from '../useTableState';
import { ConfirmDelete } from './ConfirmDelete';
import { StandardLayout } from './StandardLayout';

// Root holds the table's state (useTableState) and shares it with the parts;
// without children it renders the standard layout. It also owns the confirm
// dialog both deletes open.
export function Root<T, K extends string = string>({
  rows,
  columns,
  rowKey,
  sort,
  defaultSort,
  onSortChange,
  page,
  defaultPage,
  onPageChange,
  pageSize,
  search,
  query,
  defaultQuery,
  onQueryChange,
  groups,
  tree,
  selectable,
  selection,
  defaultSelection,
  onSelectionChange,
  onDeleteSelected,
  onDeleteAll,
  loading,
  onRowClick,
  label,
  size,
  view,
  translations,
  children,
  css,
  ...rest
}: DataTableRootProps<T, K>) {
  const { state, asking, setAsking, confirmDelete } = useTableState<T, K>({
    rows,
    columns,
    rowKey,
    sort,
    defaultSort,
    onSortChange,
    page,
    defaultPage,
    onPageChange,
    pageSize,
    search,
    query,
    defaultQuery,
    onQueryChange,
    groups,
    tree,
    selectable,
    selection,
    defaultSelection,
    onSelectionChange,
    onDeleteSelected,
    onDeleteAll,
    loading,
    onRowClick,
    label,
    size,
    view,
    translations,
  });
  return (
    <DataTableContext.Provider value={state}>
      <chakra.div data-testid="data-table" data-view={state.view} css={[state.styles.root, css]} {...rest}>
        {children ?? <StandardLayout />}
      </chakra.div>
      <ConfirmDelete asking={asking} onClose={() => setAsking(null)} onConfirm={confirmDelete} />
    </DataTableContext.Provider>
  );
}
