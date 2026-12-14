import type { RowKey } from './logic';

// Pure helpers behind DataTable's `tree` (rows nested under a parent row,
// such as categories and their sub-categories). No React here, so they are
// unit-tested directly. Keys are compared as text, so a row key 7 and a
// parent key '7' name the same row.

// TreeRow is one row of the flattened tree, in the order it shows.
export interface TreeRow<T> {
  row: T;
  key: string;
  // depth is 0 for a top-level row, 1 for its children, and so on.
  depth: number;
  // parent is the key of the row it shows under (null at the top level).
  parent: string | null;
  // hasChildren: the row has children among the rows given.
  hasChildren: boolean;
}

type KeyOf<T> = (row: T) => RowKey;
type ParentOf<T> = (row: T) => string | null | undefined;

// parentKeys gives each row's parent key, or null when the row shows at the
// top level: no parent, a parent missing from the rows (an orphan), or a
// parent chain that loops back to the row.
export function parentKeys<T>(rows: readonly T[], keyOf: KeyOf<T>, parentOf: ParentOf<T>): Map<string, string | null> {
  const raw = new Map<string, string | null>();
  for (const row of rows) {
    const p = parentOf(row);
    raw.set(String(keyOf(row)), p == null ? null : String(p));
  }
  const out = new Map<string, string | null>();
  for (const [key, p] of raw) out.set(key, p !== null && raw.has(p) && !loops(raw, key) ? p : null);
  return out;
}

// loops says whether walking up from key comes back to key.
function loops(parents: ReadonlyMap<string, string | null>, key: string): boolean {
  const seen = new Set<string>([key]);
  let p = parents.get(key) ?? null;
  while (p !== null && parents.has(p)) {
    if (seen.has(p)) return true;
    seen.add(p);
    p = parents.get(p) ?? null;
  }
  return false;
}

// flattenTree puts children right after their parent, one level deeper,
// keeping the given order among siblings: sort the rows first and the sort
// applies within each parent.
export function flattenTree<T>(rows: readonly T[], keyOf: KeyOf<T>, parentOf: ParentOf<T>): TreeRow<T>[] {
  const parents = parentKeys(rows, keyOf, parentOf);
  const children = new Map<string | null, T[]>();
  for (const row of rows) {
    const p = parents.get(String(keyOf(row))) ?? null;
    const list = children.get(p);
    if (list) list.push(row);
    else children.set(p, [row]);
  }
  const out: TreeRow<T>[] = [];
  const walk = (parent: string | null, depth: number) => {
    for (const row of children.get(parent) ?? []) {
      const key = String(keyOf(row));
      out.push({ row, key, depth, parent, hasChildren: children.has(key) });
      walk(key, depth + 1);
    }
  };
  walk(null, 0);
  return out;
}

// withAncestors keeps the rows that match and every ancestor of a match
// (search in a tree: a match shows with the rows it sits under), in the
// given order.
export function withAncestors<T>(
  rows: readonly T[],
  keyOf: KeyOf<T>,
  parentOf: ParentOf<T>,
  matches: (row: T) => boolean,
): T[] {
  const parents = parentKeys(rows, keyOf, parentOf);
  const keep = new Set<string>();
  for (const row of rows) {
    if (!matches(row)) continue;
    let key: string | null = String(keyOf(row));
    while (key !== null && !keep.has(key)) {
      keep.add(key);
      key = parents.get(key) ?? null;
    }
  }
  return rows.filter((r) => keep.has(String(keyOf(r))));
}

// treeParents lists the keys of the rows that have children (what
// defaultExpanded 'all' opens).
export function treeParents<T>(rows: readonly T[], keyOf: KeyOf<T>, parentOf: ParentOf<T>): string[] {
  const parents = new Set<string>();
  for (const p of parentKeys(rows, keyOf, parentOf).values()) if (p !== null) parents.add(p);
  return rows.map((r) => String(keyOf(r))).filter((k) => parents.has(k));
}

// collapseTree hides the rows under a closed parent. With open 'all' (while
// searching) every row shows.
export function collapseTree<T>(nodes: readonly TreeRow<T>[], open: ReadonlySet<string> | 'all'): TreeRow<T>[] {
  if (open === 'all') return nodes.slice();
  const out: TreeRow<T>[] = [];
  // hiddenBelow is the depth of the closed row being skipped, if any.
  let hiddenBelow = Number.POSITIVE_INFINITY;
  for (const n of nodes) {
    if (n.depth > hiddenBelow) continue;
    hiddenBelow = Number.POSITIVE_INFINITY;
    out.push(n);
    if (n.hasChildren && !open.has(n.key)) hiddenBelow = n.depth;
  }
  return out;
}

// topLevelCount is how many top-level rows there are: what pages count in
// a tree, so a parent never splits from its children across pages.
export function topLevelCount<T>(nodes: readonly TreeRow<T>[]): number {
  return nodes.filter((n) => n.depth === 0).length;
}

// pageTree is the rows of a 1-based page when each page holds pageSize
// top-level rows with everything under them.
export function pageTree<T>(nodes: readonly TreeRow<T>[], page: number, pageSize: number): TreeRow<T>[] {
  const size = Math.max(1, pageSize);
  const first = (Math.max(1, Math.floor(page) || 1) - 1) * size;
  let top = -1;
  return nodes.filter((n) => {
    if (n.depth === 0) top += 1;
    return top >= first && top < first + size;
  });
}

// toggleExpanded opens a closed row or closes an open one.
export function toggleExpanded(expanded: readonly string[], key: string): string[] {
  return expanded.includes(key) ? expanded.filter((k) => k !== key) : [...expanded, key];
}
