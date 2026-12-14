import { useControllableState } from '@chakra-ui/react';
import { useEffect, useMemo } from 'react';
import type { RowKey } from './logic';
import { collapseTree, flattenTree, pageTree, toggleExpanded, type TreeRow, treeParents, withAncestors } from './tree';
import type { DataTableGroups, DataTableTree } from './types';

// The tree side of DataTable.Root's state (the `tree` prop): which parents
// are open (controlled or not), the rows search keeps, and the page's rows
// with their depth.

// TreeRowView is what a row of the page needs to draw its place in the tree.
export interface TreeRowView {
  depth: number;
  hasChildren: boolean;
  open: boolean;
}

// useTreeOpen holds the open parents. 'all' (the default) stays "every
// parent" until the first click, so rows that load later start open too.
export function useTreeOpen<T>(rows: readonly T[], rowKey: (row: T) => RowKey, tree: DataTableTree<T> | undefined) {
  const [expanded, setExpanded] = useControllableState<readonly string[] | 'all' | 'none'>({
    value: tree?.expanded,
    defaultValue: () => tree?.defaultExpanded ?? 'all',
    onChange: (next) => {
      if (typeof next !== 'string') tree?.onExpandedChange?.([...next]);
    },
  });
  const parentOf = tree?.parentOf;
  const all = useMemo(() => (parentOf ? treeParents(rows, rowKey, parentOf) : []), [rows, rowKey, parentOf]);
  const list = useMemo(() => {
    if (expanded === 'all') return all;
    return expanded === 'none' ? [] : expanded;
  }, [expanded, all]);
  const open = useMemo<ReadonlySet<string>>(() => new Set(list), [list]);
  return { open, toggle: (key: RowKey) => setExpanded(toggleExpanded(list, String(key))) };
}

// treeSearch is the rows a search keeps in a tree: each match and every row
// above it. Without a query (or a search function) every row stays.
export function treeSearch<T>(
  rows: readonly T[],
  rowKey: (row: T) => RowKey,
  tree: DataTableTree<T>,
  query: string,
  search: ((row: T, query: string) => boolean) | undefined,
): T[] {
  const q = query.trim();
  if (!q || !search) return rows.slice();
  return withAncestors(rows, rowKey, tree.parentOf, (r) => search(r, q));
}

// layoutTree lays the sorted rows out as a tree and hides the rows under
// closed parents (none while searching).
export function layoutTree<T>(
  sorted: readonly T[],
  rowKey: (row: T) => RowKey,
  tree: DataTableTree<T>,
  open: ReadonlySet<string>,
  searching: boolean,
): TreeRow<T>[] {
  return collapseTree(flattenTree(sorted, rowKey, tree.parentOf), searching ? 'all' : open);
}

// treePage cuts a page of the laid-out tree by top-level rows: its rows and
// what each needs to draw its place in the tree.
export function treePage<T>(
  shown: readonly TreeRow<T>[],
  page: number,
  pageSize: number,
  open: ReadonlySet<string>,
  searching: boolean,
) {
  const nodes = pageTree(shown, page, pageSize);
  const view = nodes.map<TreeRowView>((n) => ({
    depth: n.depth,
    hasChildren: n.hasChildren,
    open: searching || open.has(n.key),
  }));
  return { rows: nodes.map((n) => n.row), view };
}

// useShapeWarning: a table takes groups or a tree; given both, the tree is
// used and the console says so once.
export function useShapeWarning<T>(groups: DataTableGroups<T> | undefined, tree: DataTableTree<T> | undefined) {
  const both = groups !== undefined && tree !== undefined;
  useEffect(() => {
    if (both) console.warn('DataTable: `groups` and `tree` were both given; the tree is used.');
  }, [both]);
}
