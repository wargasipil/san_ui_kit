import { describe, expect, it } from 'vitest';
import { sortRows } from './logic';
import {
  collapseTree,
  flattenTree,
  pageTree,
  parentKeys,
  toggleExpanded,
  topLevelCount,
  treeParents,
  withAncestors,
} from './tree';
import { layoutTree, treePage, treeSearch } from './useTreeState';

// Categories, made up: two groups with sub-categories, one group without,
// and a sub-sub-category to show any depth.
type Cat = { id: string; name: string; parent?: string; n: number };
const cats: Cat[] = [
  { id: 'otc', name: 'Over the counter', n: 214 },
  { id: 'pain', name: 'Pain relief', parent: 'otc', n: 38 },
  { id: 'cough', name: 'Cough & cold', parent: 'otc', n: 52 },
  { id: 'rx', name: 'Prescription', n: 402 },
  { id: 'abx', name: 'Antibiotics', parent: 'rx', n: 61 },
  { id: 'abx-oral', name: 'Oral antibiotics', parent: 'abx', n: 40 },
  { id: 'devices', name: 'Devices', n: 133 },
];
const key = (c: Cat) => c.id;
const parent = (c: Cat) => c.parent;
const ids = (rows: readonly { key: string }[]) => rows.map((r) => r.key);
const tree = { parentOf: parent };

describe('flattenTree', () => {
  it('puts children right after their parent, one level deeper, at any depth', () => {
    const flat = flattenTree(cats, key, parent);
    expect(ids(flat)).toEqual(['otc', 'pain', 'cough', 'rx', 'abx', 'abx-oral', 'devices']);
    expect(flat.map((r) => r.depth)).toEqual([0, 1, 1, 0, 1, 2, 0]);
    expect(flat.filter((r) => r.hasChildren).map((r) => r.key)).toEqual(['otc', 'rx', 'abx']);
    expect(flat[1].parent).toBe('otc');
  });
  it('keeps children with their parent whatever the input order', () => {
    const shuffled = [cats[5], cats[1], cats[6], cats[4], cats[0], cats[3], cats[2]];
    expect(ids(flattenTree(shuffled, key, parent))).toEqual(['devices', 'otc', 'pain', 'cough', 'rx', 'abx', 'abx-oral']);
  });
  it('shows a row whose parent is missing (an orphan) at the top level', () => {
    const orphan = { id: 'lost', name: 'Lost', parent: 'gone', n: 1 };
    const flat = flattenTree([...cats, orphan], key, parent);
    expect(flat.find((r) => r.key === 'lost')).toMatchObject({ depth: 0, parent: null });
  });
  it('breaks a parent loop instead of hiding the rows', () => {
    const loop = [
      { id: 'a', name: 'A', parent: 'b', n: 1 },
      { id: 'b', name: 'B', parent: 'a', n: 1 },
    ];
    expect(ids(flattenTree(loop, key, parent))).toEqual(['a', 'b']);
    expect(parentKeys(loop, key, parent).get('a')).toBeNull();
  });
  it('compares number keys with text parent keys', () => {
    const rows = [
      { id: 1, p: null },
      { id: 2, p: '1' },
    ];
    expect(flattenTree(rows, (r) => r.id, (r) => r.p).map((r) => r.depth)).toEqual([0, 1]);
  });
});

describe('sorting a tree', () => {
  it('sorts siblings within their parent', () => {
    const byName = sortRows(cats, { key: 'name', desc: false }, (c, k: 'name') => c[k]);
    expect(ids(flattenTree(byName, key, parent))).toEqual(['devices', 'otc', 'cough', 'pain', 'rx', 'abx', 'abx-oral']);
    const byCount = sortRows(cats, { key: 'n', desc: true }, (c, k: 'n') => c[k]);
    expect(ids(flattenTree(byCount, key, parent))).toEqual(['rx', 'abx', 'abx-oral', 'otc', 'cough', 'pain', 'devices']);
  });
});

describe('collapseTree and treeParents', () => {
  const flat = flattenTree(cats, key, parent);
  it('hides the rows under a closed parent, deeper levels included', () => {
    expect(ids(collapseTree(flat, new Set(['otc'])))).toEqual(['otc', 'pain', 'cough', 'rx', 'devices']);
    expect(ids(collapseTree(flat, new Set(['rx'])))).toEqual(['otc', 'rx', 'abx', 'devices']);
    expect(ids(collapseTree(flat, new Set(['rx', 'abx'])))).toEqual(['otc', 'rx', 'abx', 'abx-oral', 'devices']);
    expect(ids(collapseTree(flat, new Set()))).toEqual(['otc', 'rx', 'devices']);
  });
  it('shows everything with open = all (searching)', () => {
    expect(collapseTree(flat, 'all')).toHaveLength(cats.length);
  });
  it('lists the parents, the keys defaultExpanded "all" opens', () => {
    expect(treeParents(cats, key, parent)).toEqual(['otc', 'rx', 'abx']);
  });
  it('toggles a key in the open list', () => {
    expect(toggleExpanded(['otc'], 'rx')).toEqual(['otc', 'rx']);
    expect(toggleExpanded(['otc', 'rx'], 'otc')).toEqual(['rx']);
  });
});

describe('search in a tree', () => {
  it('keeps a match with all its ancestors, in order', () => {
    expect(withAncestors(cats, key, parent, (c) => c.id === 'abx-oral').map(key)).toEqual(['rx', 'abx', 'abx-oral']);
    expect(withAncestors(cats, key, parent, (c) => c.name.startsWith('C')).map(key)).toEqual(['otc', 'cough']);
  });
  it('keeps every row without a query, and none when nothing matches', () => {
    const match = (c: Cat, q: string) => c.name.toLowerCase().includes(q.toLowerCase());
    expect(treeSearch(cats, key, tree, '  ', match)).toHaveLength(cats.length);
    expect(treeSearch(cats, key, tree, 'zebra', match)).toEqual([]);
  });
  it('opens every ancestor while searching, even closed ones', () => {
    const match = (c: Cat, q: string) => c.name.toLowerCase().includes(q);
    const found = treeSearch(cats, key, tree, 'oral', match);
    const shown = layoutTree(found, key, tree, new Set(), true);
    expect(ids(shown)).toEqual(['rx', 'abx', 'abx-oral']);
    expect(treePage(shown, 1, 40, new Set(), true).view.every((v) => v.open)).toBe(true);
  });
});

describe('paging a tree', () => {
  const flat = flattenTree(cats, key, parent);
  it('counts top-level rows', () => {
    expect(topLevelCount(flat)).toBe(3);
  });
  it('never splits a parent from its children across pages', () => {
    expect(ids(pageTree(flat, 1, 1))).toEqual(['otc', 'pain', 'cough']);
    expect(ids(pageTree(flat, 2, 1))).toEqual(['rx', 'abx', 'abx-oral']);
    expect(ids(pageTree(flat, 3, 1))).toEqual(['devices']);
    expect(ids(pageTree(flat, 1, 2))).toEqual(['otc', 'pain', 'cough', 'rx', 'abx', 'abx-oral']);
  });
  it('gives each page row its depth, children and open state', () => {
    const shown = layoutTree(cats, key, tree, new Set(['otc']), false);
    const { rows, view } = treePage(shown, 1, 40, new Set(['otc']), false);
    expect(rows.map(key)).toEqual(['otc', 'pain', 'cough', 'rx', 'devices']);
    expect(view.map((v) => [v.depth, v.hasChildren, v.open])).toEqual([
      [0, true, true],
      [1, false, false],
      [1, false, false],
      [0, true, false],
      [0, false, false],
    ]);
  });
});
