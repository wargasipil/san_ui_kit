import type { HTMLChakraProps } from '@chakra-ui/react';
import type { ReactNode, Ref } from 'react';
import type { CardRole, RowKey, SortState, SortValue } from './logic';
import type { DataTableTranslations } from './texts';

// The public types of DataTable: its columns, the Root's props and the props
// of the parts.

export interface Column<T, K extends string = string> {
  key: K;
  // header is the column's name; it also names the sort button.
  header: string;
  // value is what the column sorts by (and shows, when cell is not given).
  value?: (row: T) => SortValue;
  cell?: (row: T) => ReactNode;
  // sortable defaults to true when value is given.
  sortable?: boolean;
  // numeric right-aligns the column and sorts it largest first.
  numeric?: boolean;
  // descFirst overrides which direction a first click sorts in.
  descFirst?: boolean;
  width?: string;
  // card is how the column shows on a phone's card: 'title', 'meta' (a muted
  // "Header value" line; the default), 'badge' (at the card's end), 'value'
  // (the row's main number, bold at the end of the title line), 'action' (the
  // row's main action, a full-width row under the card; clicking it does not
  // open the row) or 'hidden'. Without any title, the first shown column is
  // the title.
  card?: CardRole;
}

// DataTableGroups puts the rows under group headings (accounts by type,
// products by category): a heading row in the table, a heading above the
// cards on phones. Sorting and search work inside each group.
export interface DataTableGroups<T> {
  // of is the group a row belongs to (its key, for example 'cash').
  of(row: T): string;
  // order lists the groups in the order they show; other groups follow in
  // the order they first appear.
  order?: readonly string[];
  // label is the heading of a group; it gets every row of the group (after
  // search), so it can show a count or a sum. Default: the group's key.
  label?(group: string, rows: readonly T[]): ReactNode;
}

// DataTableTree nests rows under a parent row (categories and their
// sub-categories): children follow their parent, one step further in; a
// parent has a chevron that folds its children open and closed. Rows are
// named by the table's rowKey. Sorting works among siblings, search shows a
// match with every row above it (all open while searching), and a page
// counts top-level rows, so a parent never splits from its children.
export interface DataTableTree<T> {
  // parentOf is the key of the row this row sits under; a row without one,
  // or whose parent is missing from the rows, shows at the top level.
  parentOf(row: T): string | null | undefined;
  // defaultExpanded: which parents start open (default 'all').
  defaultExpanded?: 'all' | 'none' | readonly string[];
  // expanded / onExpandedChange: the open parents' keys, controlled by the app.
  expanded?: readonly string[];
  onExpandedChange?(expanded: string[]): void;
}

// DataTableView: 'auto' shows cards below `md` and the table from `md` on.
export type DataTableView = 'auto' | 'table' | 'cards';

// DataTableSurfaceKind: 'card' puts the toolbar, chips, table and pagination in
// one white card on the grey page (guidelines section 6, rule 1); 'plain'
// leaves them on what is behind (a detail panel, a dialog). Phones show the
// row cards on the page either way.
export type DataTableSurfaceKind = 'card' | 'plain';

export interface DataTableOwnProps<T, K extends string = string> {
  rows: readonly T[];
  columns: readonly Column<T, K>[];
  rowKey(row: T): RowKey;
  // sort / defaultSort / onSortChange. Without desc, numeric columns start largest first.
  sort?: SortState<NoInfer<K>> | null;
  defaultSort?: { key: NoInfer<K>; desc?: boolean };
  onSortChange?(details: { sort: SortState<K> | null }): void;
  // page / defaultPage / onPageChange (1-based) and pageSize (default 40).
  page?: number;
  defaultPage?: number;
  onPageChange?(details: { page: number }): void;
  pageSize?: number;
  // search enables the search box; it gets each row and the trimmed query.
  search?(row: T, query: string): boolean;
  query?: string;
  defaultQuery?: string;
  onQueryChange?(details: { query: string }): void;
  // groups puts the rows under group headings (see DataTableGroups); tree
  // nests them under parent rows (see DataTableTree). Use one or the other:
  // with both, the tree is used and the console warns (a union type that
  // forbids both broke wrappers that spread Partial<DataTableRootProps>).
  groups?: DataTableGroups<T>;
  tree?: DataTableTree<T>;
  // selectable shows a checkbox per row and select-all on the page.
  selectable?: boolean;
  selection?: readonly RowKey[];
  defaultSelection?: readonly RowKey[];
  onSelectionChange?(details: { selection: RowKey[] }): void;
  // onDeleteSelected and onDeleteAll enable their buttons; each runs after a
  // confirm dialog, once, with every key (one call, so the app makes one request).
  onDeleteSelected?(keys: RowKey[], rows: T[]): void | Promise<void>;
  onDeleteAll?(): void | Promise<void>;
  loading?: boolean;
  onRowClick?(row: T): void;
  // label names the table for screen readers.
  label?: string;
  size?: 'sm' | 'md' | 'lg';
  // view: 'auto' (default) shows cards on phones and the table from `md` on.
  view?: DataTableView;
  // surface: 'card' (the default on a page) or 'plain' (the default inside
  // DetailPage.Panel or a DataTableSurface set to 'plain').
  surface?: DataTableSurfaceKind;
  translations?: DataTableTranslations;
  // children lays out the parts; without children the standard layout is used.
  children?: ReactNode;
  ref?: Ref<HTMLDivElement>;
}

// The root also takes Chakra style props, except those whose names the table
// uses itself (columns, page, ...).
export type DataTableRootProps<T, K extends string = string> = DataTableOwnProps<T, K> &
  Omit<HTMLChakraProps<'div'>, keyof DataTableOwnProps<unknown>>;

export interface DataTablePartProps extends HTMLChakraProps<'div'> {
  ref?: Ref<HTMLDivElement>;
}

export interface DataTableSearchProps {
  placeholder?: string;
}

export interface DataTableTableProps extends Omit<HTMLChakraProps<'div'>, 'children'> {
  // empty replaces the default empty state of a table with no rows; null
  // leaves the area empty (after a failed load, guidelines section 6, "Loading").
  empty?: ReactNode;
  ref?: Ref<HTMLDivElement>;
}

export type AnyColumn = Column<unknown, string>;
