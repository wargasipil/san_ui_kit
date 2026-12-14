import { describe, expect, it } from 'vitest';
import type { WarningItem } from '../../components/WarningBar';
import { chipScrollLeft, compactShown } from './scroll';
import {
  countTone,
  type DetailTab,
  type DetailTabTree,
  flatTabs,
  resolveTab,
  tabCountText,
  tabSections,
  warningsForTabs,
} from './tabs';

// The logic of DetailPage (guidelines section 5, "Detail pages"): the tab
// tree, hidden tabs, counts, the one-line header and the chip row.

const tab = (value: string, extra: Partial<DetailTab> = {}): DetailTab => ({ value, label: value, ...extra });

const tree: DetailTabTree = [
  tab('summary'),
  { label: 'Prices', tabs: [tab('units', { count: 3 }), tab('bulk')] },
  { label: 'Stock', tabs: [tab('batches', { count: 4, needsAction: true }), tab('movements')] },
  { label: 'Other', tabs: [tab('makers', { count: 2 })] },
];

describe('tabSections and flatTabs', () => {
  it('keep the order of the tree, the summary first, with each group heading', () => {
    expect(tabSections(tree).map((s) => [s.heading, s.tabs.map((t) => t.value)])).toEqual([
      [undefined, ['summary']],
      ['Prices', ['units', 'bulk']],
      ['Stock', ['batches', 'movements']],
      ['Other', ['makers']],
    ]);
    expect(flatTabs(tree).map((t) => t.value)).toEqual(['summary', 'units', 'bulk', 'batches', 'movements', 'makers']);
  });
  it('drop a group whose tabs a role cannot open, heading and all', () => {
    const cashier: DetailTabTree = [tree[0], tree[1], tree[2], { label: 'Other', tabs: [] }];
    expect(tabSections(cashier).map((s) => s.heading)).toEqual([undefined, 'Prices', 'Stock']);
    expect(flatTabs(cashier).some((t) => t.value === 'makers')).toBe(false);
  });
  it('put tabs without a group that stand together in one block', () => {
    const plain: DetailTabTree = [tab('a'), tab('b'), { label: 'G', tabs: [tab('c')] }, tab('d')];
    expect(tabSections(plain).map((s) => s.tabs.map((t) => t.value))).toEqual([['a', 'b'], ['c'], ['d']]);
  });
});

describe('resolveTab', () => {
  const tabs = flatTabs(tree);
  it('shows the asked tab when it is in the list', () => {
    expect(resolveTab(tabs, 'batches')).toBe('batches');
  });
  it('shows the first tab for a hidden or unknown tab, or without a value', () => {
    expect(resolveTab(tabs.filter((t) => t.value !== 'makers'), 'makers')).toBe('summary');
    expect(resolveTab(tabs, 'nope')).toBe('summary');
    expect(resolveTab(tabs, undefined)).toBe('summary');
  });
  it('is undefined without tabs', () => {
    expect(resolveTab([], 'summary')).toBeUndefined();
  });
});

describe('countTone', () => {
  it('is amber (action) when the tab needs action, plain otherwise, none without a count', () => {
    expect(countTone(tab('b', { count: 4, needsAction: true }))).toBe('action');
    expect(countTone(tab('u', { count: 3 }))).toBe('plain');
    expect(countTone(tab('z', { count: 0 }))).toBe('plain');
    expect(countTone(tab('s'))).toBeNull();
    expect(countTone(tab('s', { needsAction: true }))).toBeNull();
  });
});

describe('tabCountText', () => {
  it("writes a count in the reader's number format", () => {
    expect(tabCountText(1284, 'id')).toBe('1.284');
    expect(tabCountText(1284, 'en')).toBe('1,284');
    expect(tabCountText(4, 'id')).toBe('4');
  });
});

describe('warningsForTabs', () => {
  const items: WarningItem[] = [
    { id: 'a', severity: 'urgent', text: 'a', linkLabel: 'See batch', tab: 'batches' },
    { id: 'b', severity: 'soon', text: 'b', linkLabel: 'See makers', tab: 'makers' },
    { id: 'c', severity: 'soon', text: 'c', linkLabel: 'Open', href: '/elsewhere', tab: 'makers' },
  ];
  it('keeps the link of a warning whose tab is open to the role and drops a dead one', () => {
    const tabs = flatTabs(tree).filter((t) => t.value !== 'makers');
    const out = warningsForTabs(items, tabs);
    expect(out.map((w) => w.linkLabel)).toEqual(['See batch', undefined, 'Open']);
    expect(out.map((w) => w.text)).toEqual(['a', 'b', 'c']);
  });
});

describe('compactShown (the one-line header)', () => {
  it('shows once the header has gone under the sticky line', () => {
    expect(compactShown(300, 56)).toBe(false);
    expect(compactShown(57, 56)).toBe(false);
    expect(compactShown(56, 56)).toBe(true);
    expect(compactShown(-120, 56)).toBe(true);
  });
});

describe('chipScrollLeft (the selected chip scrolls into view)', () => {
  const row = { start: 0, size: 360 };
  it('leaves a chip that is in view alone', () => {
    expect(chipScrollLeft(row, { start: 100, size: 80 })).toBeNull();
  });
  it('scrolls right to a chip past the right edge, with a margin', () => {
    expect(chipScrollLeft(row, { start: 400, size: 80 })).toBe(400 + 80 + 16 - 360);
  });
  it('scrolls left to a chip before the left edge, with a margin, never below 0', () => {
    expect(chipScrollLeft({ start: 300, size: 360 }, { start: 200, size: 80 })).toBe(184);
    expect(chipScrollLeft({ start: 300, size: 360 }, { start: 8, size: 80 })).toBe(0);
  });
  it('lines up a chip wider than the row with its start', () => {
    expect(chipScrollLeft({ start: 0, size: 100 }, { start: 300, size: 200 })).toBe(284);
  });
});
