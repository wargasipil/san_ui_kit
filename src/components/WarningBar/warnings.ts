import type { ReactNode } from 'react';

// The logic of WarningBar: the order of the warnings and which of them show
// while the bar is folded (guidelines section 5, "Detail pages", rule 6).

// WarningSeverity: 'urgent' (red: expired, overdue, failed, under a month
// left) or 'soon' (amber: needs action before long).
export type WarningSeverity = 'urgent' | 'soon';

export interface WarningItem {
  // id keeps the warning's place between renders.
  id: string;
  severity: WarningSeverity;
  // text says what needs action: "40 tablets (batch B2512-11) expire in under a month".
  text: ReactNode;
  // linkLabel is the text of the warning's link ("See batch"); without it the
  // warning shows no link.
  linkLabel?: string;
  // href makes the link a real link; otherwise it is a button that calls the
  // bar's onOpen (DetailPage.Warnings opens the warning's tab).
  href?: string;
  // tab is the value of the tab that holds the warning (DetailPage).
  tab?: string;
}

const rank: Record<WarningSeverity, number> = { urgent: 0, soon: 1 };

// sortWarnings puts the most urgent first and keeps the given order inside a
// severity.
export function sortWarnings<W extends WarningItem>(items: readonly W[]): W[] {
  return items
    .map((item, i) => ({ item, i }))
    .sort((a, b) => rank[a.item.severity] - rank[b.item.severity] || a.i - b.i)
    .map((x) => x.item);
}

// topSeverity is the colour of the whole bar: its most urgent warning's.
export function topSeverity(items: readonly WarningItem[]): WarningSeverity | null {
  if (items.length === 0) return null;
  return items.some((w) => w.severity === 'urgent') ? 'urgent' : 'soon';
}

export interface WarningSplit<W extends WarningItem> {
  // shown are the warnings on screen, most urgent first.
  shown: W[];
  // hidden is how many the folded bar leaves out ("+N more").
  hidden: number;
}

// splitWarnings gives what the bar shows: folded, the first `folded` warnings
// (one by default) and the count of the rest; open, all of them.
export function splitWarnings<W extends WarningItem>(items: readonly W[], open: boolean, folded = 1): WarningSplit<W> {
  const sorted = sortWarnings(items);
  const keep = open ? sorted.length : Math.max(1, folded);
  return { shown: sorted.slice(0, keep), hidden: Math.max(0, sorted.length - keep) };
}
