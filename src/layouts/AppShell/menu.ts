import type { ReactNode } from 'react';

// The menu tree of an app and the pure logic behind it: lookups, the
// one-open-parent rule and the menu search. No React rendering here, so it is
// unit-tested directly (AppShell.test.ts).
//
// One tree per app drives both the desktop sidebar and the phone's menu
// drawer. It has two levels at most: a parent holds pages, a page holds
// nothing. Groups put a heading above some items.
//
//   const menu: MenuTree = [
//     { value: 'home', label: t('home'), icon: <HomeIcon />, href: '#/' },
//     { label: t('work'), items: [                                     a group
//       { value: 'runs', label: t('runs'), icon: <PlayIcon />, children: [  a parent
//         { value: 'runs-all', label: t('allRuns'), href: '#/runs' },        a page
//       ] },
//     ] },
//   ];

export interface MenuItem {
  // value identifies the item; the shell's `value` is the current page's value.
  value: string;
  // label is the item's name in the current language (the app passes its own
  // translated text, so the menu search works in that language).
  label: string;
  // shortLabel is the name under the icon in the phone's bottom bar, where
  // there is room for about 12 characters (e.g. "Pembelian" for
  // "Pesanan pembelian"); without it the bar shows `label`, cut with "...".
  shortLabel?: string;
  icon?: ReactNode;
  // href makes a page a link; without it, it is a button (route in onValueChange).
  href?: string;
  // badge is shown at the end of the item (a count).
  badge?: ReactNode;
  // children makes the item a parent: tapping it opens or closes its pages.
  // Only two levels are shown; children of children are ignored.
  children?: readonly MenuItem[];
}

export interface MenuGroup {
  // label is the group's heading; a group without one has no heading.
  label?: string;
  items: readonly MenuItem[];
}

// MenuTree is the app's menu: groups, items, or both mixed (items outside a
// group form groups without a heading).
export type MenuTree = readonly (MenuItem | MenuGroup)[];

export interface NormalGroup {
  // key is stable for React: the heading, or the index of an unnamed group.
  key: string;
  label?: string;
  items: MenuItem[];
}

function isGroup(node: MenuItem | MenuGroup): node is MenuGroup {
  return Array.isArray((node as MenuGroup).items);
}

// normalizeMenu turns a tree into groups and cuts it to two levels.
export function normalizeMenu(tree: MenuTree): NormalGroup[] {
  const out: NormalGroup[] = [];
  let loose: MenuItem[] | null = null;
  const cut = (item: MenuItem): MenuItem =>
    item.children
      ? { ...item, children: item.children.map(({ children: _deeper, ...page }) => page) }
      : item;
  for (const node of tree) {
    if (isGroup(node)) {
      loose = null;
      out.push({ key: node.label ?? `group-${out.length}`, label: node.label, items: node.items.map(cut) });
    } else {
      if (!loose) {
        loose = [];
        out.push({ key: `group-${out.length}`, items: loose });
      }
      loose.push(cut(node));
    }
  }
  return out;
}

// bottomLabel is the text the phone's bottom bar shows for a page.
export function bottomLabel(item: Pick<MenuItem, 'label' | 'shortLabel'>): string {
  return item.shortLabel?.trim() || item.label;
}

export function isParent(item: MenuItem): boolean {
  return (item.children?.length ?? 0) > 0;
}

export interface MenuHit {
  item: MenuItem;
  // parent is the item's parent; undefined for a top-level page.
  parent?: MenuItem;
  group: NormalGroup;
}

// pages lists every page (items without children) in menu order.
export function menuPages(groups: readonly NormalGroup[]): MenuHit[] {
  const out: MenuHit[] = [];
  for (const group of groups) {
    for (const item of group.items) {
      if (isParent(item)) {
        for (const child of item.children ?? []) out.push({ item: child, parent: item, group });
      } else {
        out.push({ item, group });
      }
    }
  }
  return out;
}

// findMenuItem finds the page or parent with value.
export function findMenuItem(groups: readonly NormalGroup[], value: string | undefined): MenuHit | undefined {
  if (value === undefined) return undefined;
  for (const group of groups) {
    for (const item of group.items) {
      if (item.value === value) return { item, group };
      for (const child of item.children ?? []) {
        if (child.value === value) return { item: child, parent: item, group };
      }
    }
  }
  return undefined;
}

// parentOf is the value of the parent holding the page value, if any.
export function parentOf(groups: readonly NormalGroup[], value: string | undefined): string | undefined {
  return findMenuItem(groups, value)?.parent?.value;
}

// toggleParent is the open parent after a tap on parent: only one parent is
// open at a time, and tapping the open one closes it.
export function toggleParent(open: string | null, parent: string): string | null {
  return open === parent ? null : parent;
}

// openAfterNavigate is the open parent after the current page changed to
// value: the page's own parent opens; a top-level page keeps what was open.
export function openAfterNavigate(
  groups: readonly NormalGroup[],
  open: string | null,
  value: string | undefined,
): string | null {
  return parentOf(groups, value) ?? open;
}

function words(query: string): string[] {
  return query.toLocaleLowerCase().split(/\s+/).filter(Boolean);
}

function matches(label: string, ws: readonly string[]): boolean {
  const l = label.toLocaleLowerCase();
  return ws.every((w) => l.includes(w));
}

export interface MenuSearchGroup {
  group: NormalGroup;
  hits: MenuHit[];
}

// searchMenu finds the pages whose name holds every word of query (any case).
// A parent whose own name matches brings all its pages. Matches from every
// parent show at once (the one-open rule pauses while searching), grouped by
// their group so headings stay. An empty query finds nothing.
export function searchMenu(groups: readonly NormalGroup[], query: string): MenuSearchGroup[] {
  const ws = words(query);
  if (ws.length === 0) return [];
  const out: MenuSearchGroup[] = [];
  for (const group of groups) {
    const hits: MenuHit[] = [];
    for (const item of group.items) {
      if (isParent(item)) {
        const all = matches(item.label, ws);
        for (const child of item.children ?? []) {
          if (all || matches(child.label, ws)) hits.push({ item: child, parent: item, group });
        }
      } else if (matches(item.label, ws)) {
        hits.push({ item, group });
      }
    }
    if (hits.length > 0) out.push({ group, hits });
  }
  return out;
}

// highlightParts splits label into the parts that match a word of query and
// the rest, for showing matches in bold: [{ text, match }].
export function highlightParts(label: string, query: string): { text: string; match: boolean }[] {
  const ws = words(query);
  const lower = label.toLocaleLowerCase();
  const marked = new Array<boolean>(label.length).fill(false);
  for (const w of ws) {
    let from = 0;
    for (;;) {
      const at = lower.indexOf(w, from);
      if (at < 0) break;
      marked.fill(true, at, at + w.length);
      from = at + w.length;
    }
  }
  const parts: { text: string; match: boolean }[] = [];
  for (let i = 0; i < label.length; i++) {
    const last = parts[parts.length - 1];
    if (last && last.match === marked[i]) last.text += label[i];
    else parts.push({ text: label[i], match: marked[i] });
  }
  return parts;
}

// keyboardOpen guesses whether the on-screen keyboard is open: the visual
// viewport is much shorter than the layout viewport while a text field has focus.
export function keyboardOpen(layoutHeight: number, visualHeight: number, editing: boolean): boolean {
  return editing && layoutHeight - visualHeight > 120;
}
