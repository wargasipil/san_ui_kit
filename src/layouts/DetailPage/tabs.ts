import type { ReactNode } from 'react';
import type { WarningItem } from '../../components/WarningBar';

// The tabs of a detail page (guidelines section 5, "Detail pages", rules 2, 3,
// 8 and 9): one tree, given once, that the desktop rail and the phone's chip
// row both show, so they always hold the same tabs in the same order.

export interface DetailTab {
  value: string;
  label: string;
  // icon is a flat Lucide icon (`<icons.chart />`, `<PackageIcon />`).
  icon?: ReactNode;
  // count shows on the right of the tab (how many batches, prices, ...).
  count?: number;
  // needsAction turns the count amber: something in the tab needs action.
  needsAction?: boolean;
}

// DetailTabGroup is a group of tabs under a small uppercase heading.
export interface DetailTabGroup {
  label: string;
  tabs: readonly DetailTab[];
}

// DetailTabTree is the whole list: tabs without a group (the summary, first)
// and groups. Roles hide what they cannot open by leaving it out.
export type DetailTabTree = readonly (DetailTab | DetailTabGroup)[];

// TabSection is one block of the rail: a group with its heading, or the
// tabs without a group (heading undefined).
export interface TabSection {
  heading?: string;
  tabs: DetailTab[];
}

const isGroup = (x: DetailTab | DetailTabGroup): x is DetailTabGroup => 'tabs' in x;

// tabSections turns the tree into the rail's blocks: tabs next to each other
// without a group share one block, and a group left without tabs (a role sees
// none of them) is dropped with its heading.
export function tabSections(tree: DetailTabTree): TabSection[] {
  const out: TabSection[] = [];
  for (const node of tree) {
    if (isGroup(node)) {
      if (node.tabs.length > 0) out.push({ heading: node.label, tabs: [...node.tabs] });
      continue;
    }
    const last = out[out.length - 1];
    if (last && last.heading === undefined) last.tabs.push(node);
    else out.push({ tabs: [node] });
  }
  return out;
}

// flatTabs lists every tab in the order of the tree (the phone's chips).
export function flatTabs(tree: DetailTabTree): DetailTab[] {
  return tabSections(tree).flatMap((s) => s.tabs);
}

// resolveTab is the tab on show: the asked one when it is in the list, else
// the first (a link to a tab the role cannot open lands on the summary).
export function resolveTab(tabs: readonly DetailTab[], value: string | undefined): string | undefined {
  if (value !== undefined && tabs.some((t) => t.value === value)) return value;
  return tabs[0]?.value;
}

// CountTone: 'action' (amber) when the tab needs action, 'plain' otherwise,
// null when the tab shows no count.
export type CountTone = 'action' | 'plain';

export function countTone(tab: DetailTab): CountTone | null {
  if (tab.count === undefined) return null;
  return tab.needsAction ? 'action' : 'plain';
}

// tabCountText writes a tab's count in the reader's number format: 1,284 in
// English, 1.284 in Indonesian.
export function tabCountText(count: number, lang: string): string {
  return count.toLocaleString(lang === 'id' ? 'id-ID' : 'en-US');
}

// warningsForTabs drops the link of a warning whose tab is not in the list
// (the role cannot open it): the warning still shows, without a dead link.
export function warningsForTabs<W extends WarningItem>(items: readonly W[], tabs: readonly DetailTab[]): W[] {
  return items.map((w) =>
    w.tab !== undefined && w.href === undefined && !tabs.some((t) => t.value === w.tab)
      ? { ...w, linkLabel: undefined }
      : w,
  );
}
