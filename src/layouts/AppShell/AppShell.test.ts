import { describe, expect, it } from 'vitest';
import {
  bottomLabel,
  findMenuItem,
  highlightParts,
  keyboardOpen,
  type MenuTree,
  menuPages,
  normalizeMenu,
  openAfterNavigate,
  parentOf,
  searchMenu,
  toggleParent,
} from './menu';

// The menu logic shared by the desktop sidebar and the phone's menu drawer.

const tree: MenuTree = [
  { value: 'home', label: 'Home', href: '#/' },
  {
    label: 'Work',
    items: [
      { value: 'workflows', label: 'Workflows', href: '#/workflows' },
      {
        value: 'runs',
        label: 'Runs',
        children: [
          { value: 'runs-all', label: 'All runs', href: '#/runs' },
          { value: 'runs-failed', label: 'Failed', href: '#/runs/failed' },
          { value: 'runs-running', label: 'Running', href: '#/runs/running' },
        ],
      },
      { value: 'topics', label: 'Topics' },
    ],
  },
  {
    label: 'Setup',
    items: [
      {
        value: 'remote',
        label: 'Browser Remote',
        children: [{ value: 'remote-browsers', label: 'Connected browsers' }],
      },
      {
        value: 'settings',
        label: 'Settings',
        children: [
          { value: 'connections', label: 'Connections' },
          { value: 'bots', label: 'Telegram bots' },
          {
            value: 'about',
            label: 'About',
            // A third level is cut off.
            children: [{ value: 'licenses', label: 'Licenses' }],
          },
        ],
      },
    ],
  },
];

const groups = normalizeMenu(tree);

describe('normalizeMenu', () => {
  it('puts loose items into a group without heading and keeps named groups', () => {
    expect(groups.map((g) => g.label)).toEqual([undefined, 'Work', 'Setup']);
    expect(groups[0].items.map((i) => i.value)).toEqual(['home']);
  });

  it('joins consecutive loose items into one group', () => {
    const g = normalizeMenu([
      { value: 'a', label: 'A' },
      { value: 'b', label: 'B' },
      { label: 'X', items: [] },
      { value: 'c', label: 'C' },
    ]);
    expect(g.map((x) => x.items.map((i) => i.value))).toEqual([['a', 'b'], [], ['c']]);
    expect(new Set(g.map((x) => x.key)).size).toBe(3);
  });

  it('shows two levels only', () => {
    const about = findMenuItem(groups, 'about');
    expect(about?.parent?.value).toBe('settings');
    expect(about?.item.children).toBeUndefined();
    expect(findMenuItem(groups, 'licenses')).toBeUndefined();
  });
});

describe('current page', () => {
  it('finds a page, its parent and its group', () => {
    const hit = findMenuItem(groups, 'runs-failed');
    expect(hit?.item.label).toBe('Failed');
    expect(hit?.parent?.value).toBe('runs');
    expect(hit?.group.label).toBe('Work');
  });

  it("knows the current page's parent", () => {
    expect(parentOf(groups, 'connections')).toBe('settings');
    expect(parentOf(groups, 'workflows')).toBeUndefined();
    expect(parentOf(groups, 'nope')).toBeUndefined();
    expect(parentOf(groups, undefined)).toBeUndefined();
  });

  it("opens the current page's parent after navigating", () => {
    expect(openAfterNavigate(groups, null, 'runs-failed')).toBe('runs');
    // Only one parent is open: navigating into Settings closes Runs.
    expect(openAfterNavigate(groups, 'runs', 'bots')).toBe('settings');
    // A top-level page keeps what the user opened.
    expect(openAfterNavigate(groups, 'remote', 'home')).toBe('remote');
  });

  it('lists every page in menu order', () => {
    expect(menuPages(groups).map((h) => h.item.value)).toEqual([
      'home',
      'workflows',
      'runs-all',
      'runs-failed',
      'runs-running',
      'topics',
      'remote-browsers',
      'connections',
      'bots',
      'about',
    ]);
  });
});

describe('accordion', () => {
  it('opens one parent at a time; tapping the open parent closes it', () => {
    let open: string | null = null;
    open = toggleParent(open, 'runs');
    expect(open).toBe('runs');
    open = toggleParent(open, 'settings');
    expect(open).toBe('settings');
    open = toggleParent(open, 'settings');
    expect(open).toBeNull();
  });
});

describe('searchMenu', () => {
  const values = (q: string) => searchMenu(groups, q).flatMap((g) => g.hits.map((h) => h.item.value));

  it('finds pages by name, any case, from every parent at once', () => {
    expect(values('conn')).toEqual(['remote-browsers', 'connections']);
    expect(values('CONN')).toEqual(['remote-browsers', 'connections']);
  });

  it('shows each match with its parent and keeps group headings', () => {
    const res = searchMenu(groups, 'conn');
    expect(res.map((g) => g.group.label)).toEqual(['Setup']);
    expect(res[0].hits.map((h) => h.parent?.label)).toEqual(['Browser Remote', 'Settings']);
  });

  it('needs every word of the query', () => {
    expect(values('telegram bots')).toEqual(['bots']);
    expect(values('telegram runs')).toEqual([]);
  });

  it("brings every page of a parent whose own name matches", () => {
    expect(values('runs')).toEqual(['runs-all', 'runs-failed', 'runs-running']);
  });

  it('finds top-level pages and nothing for an empty query', () => {
    expect(values('home')).toEqual(['home']);
    expect(values('   ')).toEqual([]);
  });

  it('searches the labels it is given, so the current language', () => {
    const id = normalizeMenu([{ value: 'runs', label: 'Jalankan', children: [{ value: 'f', label: 'Gagal' }] }]);
    expect(searchMenu(id, 'gag').flatMap((g) => g.hits.map((h) => h.item.value))).toEqual(['f']);
    expect(searchMenu(id, 'failed')).toEqual([]);
  });
});

describe('helpers', () => {
  it('marks the matching parts of a label', () => {
    expect(highlightParts('Connected browsers', 'conn')).toEqual([
      { text: 'Conn', match: true },
      { text: 'ected browsers', match: false },
    ]);
    expect(highlightParts('Telegram bots', 'bot gram')).toEqual([
      { text: 'Tele', match: false },
      { text: 'gram', match: true },
      { text: ' ', match: false },
      { text: 'bot', match: true },
      { text: 's', match: false },
    ]);
    expect(highlightParts('Runs', '')).toEqual([{ text: 'Runs', match: false }]);
  });

  it('guesses the on-screen keyboard', () => {
    expect(keyboardOpen(844, 500, true)).toBe(true);
    expect(keyboardOpen(844, 500, false)).toBe(false);
    expect(keyboardOpen(844, 800, true)).toBe(false);
  });
});

describe('bottomLabel', () => {
  it('uses the short name when there is one', () => {
    expect(bottomLabel({ label: 'Pesanan pembelian', shortLabel: 'Pembelian' })).toBe('Pembelian');
  });
  it('falls back to the label when the short name is missing or blank', () => {
    expect(bottomLabel({ label: 'Gudang' })).toBe('Gudang');
    expect(bottomLabel({ label: 'Gudang', shortLabel: '  ' })).toBe('Gudang');
  });
});
