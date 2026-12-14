// Pure helpers behind DataTable and useSort: sorting, filtering, paging and
// row selection. No React here, so they are unit-tested directly.

export type SortValue = number | string | bigint | Date | boolean | null | undefined;
export type SortState<K extends string = string> = { key: K; desc: boolean };

function rank(v: SortValue): number | string {
  if (v instanceof Date) return v.getTime();
  if (typeof v === 'boolean') return v ? 1 : 0;
  if (typeof v === 'bigint') return Number(v);
  return v as number | string;
}

// compareValues orders numbers numerically and text naturally ("run 2"
// before "run 10"). Empty values (null, undefined, NaN) always go last,
// whatever the direction, so they never crowd the top of a table.
export function compareValues(a: SortValue, b: SortValue): number {
  const x = a == null ? null : rank(a);
  const y = b == null ? null : rank(b);
  const xEmpty = x === null || (typeof x === 'number' && Number.isNaN(x));
  const yEmpty = y === null || (typeof y === 'number' && Number.isNaN(y));
  if (xEmpty || yEmpty) return xEmpty === yEmpty ? 0 : xEmpty ? 1 : -1;
  if (typeof x === 'string' || typeof y === 'string') {
    return String(x).localeCompare(String(y), undefined, { numeric: true, sensitivity: 'base' });
  }
  return (x as number) - (y as number);
}

function isEmpty(v: SortValue): boolean {
  return v == null || (typeof v === 'number' && Number.isNaN(v));
}

// sortRows returns a sorted copy; rows with equal values keep their order,
// and empty values stay at the end in both directions.
export function sortRows<T, K extends string>(
  rows: readonly T[],
  sort: SortState<K> | null | undefined,
  value: (row: T, key: K) => SortValue,
): T[] {
  if (!sort) return rows.slice();
  return rows
    .map((row, i) => ({ row, i, v: value(row, sort.key) }))
    .sort((a, b) => {
      const ea = isEmpty(a.v);
      const eb = isEmpty(b.v);
      if (ea || eb) return ea === eb ? a.i - b.i : ea ? 1 : -1;
      const c = compareValues(a.v, b.v);
      return (sort.desc ? -c : c) || a.i - b.i;
    })
    .map((x) => x.row);
}

// nextSort is the state after a click on key's header: the same key flips
// the order; a new key starts largest first when descFirst says so
// (numbers, money), else A to Z.
export function nextSort<K extends string>(current: SortState<K> | null | undefined, key: K, descFirst: boolean): SortState<K> {
  if (current && current.key === key) return { key, desc: !current.desc };
  return { key, desc: descFirst };
}

export function filterRows<T>(rows: readonly T[], query: string, match?: (row: T, query: string) => boolean): T[] {
  const q = query.trim();
  if (!q || !match) return rows.slice();
  return rows.filter((r) => match(r, q));
}

// textMatch is a ready search function: every word of the query must occur,
// case-insensitively, in one of the given fields.
export function textMatch<T>(fields: (row: T) => (string | number | null | undefined)[]) {
  return (row: T, query: string): boolean => {
    const hay = fields(row)
      .filter((f) => f != null)
      .join(' ')
      .toLocaleLowerCase();
    return query
      .toLocaleLowerCase()
      .split(/\s+/)
      .filter(Boolean)
      .every((w) => hay.includes(w));
  };
}

export function pageCount(total: number, pageSize: number): number {
  return Math.max(1, Math.ceil(total / Math.max(1, pageSize)));
}

// clampPage keeps a 1-based page inside 1..pageCount (after rows were deleted).
export function clampPage(page: number, total: number, pageSize: number): number {
  return Math.min(Math.max(1, Math.floor(page) || 1), pageCount(total, pageSize));
}

export function paginate<T>(rows: readonly T[], page: number, pageSize: number): T[] {
  const p = clampPage(page, rows.length, pageSize);
  return rows.slice((p - 1) * pageSize, p * pageSize);
}

// pageRange is the 1-based "from-to of total" of a page; from is 0 when empty.
export function pageRange(page: number, pageSize: number, total: number): { from: number; to: number; total: number } {
  if (total === 0) return { from: 0, to: 0, total };
  const p = clampPage(page, total, pageSize);
  return { from: (p - 1) * pageSize + 1, to: Math.min(p * pageSize, total), total };
}

export type RowKey = string | number;
export type PageSelection = 'none' | 'some' | 'all';

// pageSelection says whether none, some or all rows of the page are selected.
export function pageSelection(selected: ReadonlySet<RowKey>, pageKeys: readonly RowKey[]): PageSelection {
  if (pageKeys.length === 0) return 'none';
  const n = pageKeys.filter((k) => selected.has(k)).length;
  return n === 0 ? 'none' : n === pageKeys.length ? 'all' : 'some';
}

// togglePage selects every row of the page, or clears them when all were
// selected already. Selected rows on other pages stay selected.
export function togglePage(selected: ReadonlySet<RowKey>, pageKeys: readonly RowKey[]): Set<RowKey> {
  const next = new Set(selected);
  if (pageSelection(selected, pageKeys) === 'all') pageKeys.forEach((k) => next.delete(k));
  else pageKeys.forEach((k) => next.add(k));
  return next;
}

export function toggleRow(selected: ReadonlySet<RowKey>, key: RowKey): Set<RowKey> {
  const next = new Set(selected);
  if (next.has(key)) next.delete(key);
  else next.add(key);
  return next;
}

// pruneSelection drops keys whose rows are gone; it returns the same set
// when nothing changed, so a React state update can be skipped.
export function pruneSelection(selected: ReadonlySet<RowKey>, existing: readonly RowKey[]): ReadonlySet<RowKey> {
  const all = new Set(existing);
  let changed = false;
  const next = new Set<RowKey>();
  selected.forEach((k) => {
    if (all.has(k)) next.add(k);
    else changed = true;
  });
  return changed ? next : selected;
}

// groupRows puts rows of the same group together (DataTable's `groups`): the
// groups in `order` first, in that order, then any other group in the order it
// first appears. Inside a group the rows keep their order, so a sort applies
// within each group.
export function groupRows<T>(rows: readonly T[], of: (row: T) => string, order: readonly string[] = []): T[] {
  const buckets = new Map<string, T[]>(order.map((g) => [g, []]));
  for (const row of rows) {
    const g = of(row);
    const bucket = buckets.get(g);
    if (bucket) bucket.push(row);
    else buckets.set(g, [row]);
  }
  return [...buckets.values()].flat();
}

// groupStarts marks the rows that start a group on the page: the first row,
// and each row whose group differs from the row before it. A group that
// carries on from the previous page gets its heading again.
export function groupStarts(groups: readonly string[]): boolean[] {
  return groups.map((g, i) => i === 0 || groups[i - 1] !== g);
}

// CardRole says how a column shows on a phone, where DataTable shows a card
// per row: the title line, a muted meta line ("Header value"), a badge at the
// card's end, the main number at the end of the title line ('value': a total,
// a price), the row's main action as a full-width button under the card
// ('action'), or not at all.
export type CardRole = 'title' | 'meta' | 'badge' | 'value' | 'action' | 'hidden';

// cardRoles gives each column (by key) its role on a card: the column's own
// `card`, else meta; when no column is the title, the first shown column is.
export function cardRoles(columns: readonly { key: string; card?: CardRole }[]): Map<string, CardRole> {
  const roles = new Map<string, CardRole>(columns.map((c) => [c.key, c.card ?? 'meta']));
  if (![...roles.values()].includes('title')) {
    const first = columns.find((c) => c.card === undefined || c.card === 'meta');
    if (first) roles.set(first.key, 'title');
  }
  return roles;
}
