import { chakra } from '@chakra-ui/react';
import { useContext } from 'react';
import { DataTableContext, DataTableSurfaceContext } from '../context';
import type { DataTableRootProps } from '../types';
import { useTableState } from '../useTableState';
import { ConfirmDelete } from './ConfirmDelete';
import { StandardLayout } from './StandardLayout';

// Root holds the table's state (useTableState) and shares it with the parts;
// without children it renders the standard layout. It also owns the confirm
// dialog both deletes open. On a page it is one white card around all its
// parts (`surface`); on phones the row cards sit on the page.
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
  surface,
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
  const around = useContext(DataTableSurfaceContext);
  return (
    <DataTableContext.Provider value={state}>
      <chakra.div
        data-testid="data-table"
        data-scope="data-table"
        data-part="root"
        data-view={state.view}
        data-surface={surface ?? around}
        css={[state.styles.root, css]}
        {...rest}
      >
        {children ?? <StandardLayout />}
      </chakra.div>
      <ConfirmDelete asking={asking} onClose={() => setAsking(null)} onConfirm={confirmDelete} />
    </DataTableContext.Provider>
  );
}
