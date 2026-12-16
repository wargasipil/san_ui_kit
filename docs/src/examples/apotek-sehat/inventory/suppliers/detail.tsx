import { type DetailActions, type DetailTabTree, formatMoney, type I18n, icons, type WarningItem, type Ymd } from '@wargasipil/san-ui-kit';
import { ArchiveIcon, ArchiveRestoreIcon, ClipboardListIcon, FilePlusIcon, LayoutGridIcon, PillIcon, WalletIcon } from 'lucide-react';
import { newPurchaseHref } from './links';
import type { Supplier } from './data';
import { type Bill, dayDiff, dueState, leftOf } from './ledger';
import type { SupKey } from './messages';
import { dayMonth } from './words';

// A supplier's tabs, warnings and header actions (guidelines section 5,
// "Detail pages", rules 1, 2, 3 and 6).

type T = I18n<SupKey>['t'];

export interface TabCounts {
  orders: number;
  // unpaid is how many bills have something left; due is true when one of
  // them is past due or due soon (the count turns amber).
  unpaid: number;
  due: boolean;
  medicines: number;
}

// tabsOf: the summary, then the Purchasing group with the POs, the bills and
// the medicines with their prices.
export function tabsOf(t: T, c: TabCounts): DetailTabTree {
  return [
    { value: 'summary', label: t('sup.tab.summary'), icon: <LayoutGridIcon /> },
    {
      label: t('sup.tab.buying'),
      tabs: [
        { value: 'orders', label: t('sup.tab.orders'), icon: <ClipboardListIcon />, count: c.orders },
        {
          value: 'bills',
          label: t('sup.tab.bills'),
          icon: <WalletIcon />,
          ...(c.unpaid > 0 ? { count: c.unpaid, needsAction: c.due } : {}),
        },
        { value: 'prices', label: t('sup.tab.prices'), icon: <PillIcon />, count: c.medicines },
      ],
    },
  ];
}

// warningsOf: a red warning per bill past due and an amber one per bill due
// soon, each linking to the bills tab (the bar puts the red ones first).
export function warningsOf({ t, n, lang }: Pick<I18n<SupKey>, 't' | 'n' | 'lang'>, bills: readonly Bill[], today: Ymd): WarningItem[] {
  return bills.flatMap((b): WarningItem[] => {
    const state = dueState(b, today);
    const amount = formatMoney(leftOf(b), lang);
    const link = { linkLabel: t('sup.warn.link'), tab: 'bills' };
    if (state === 'late') {
      return [{ id: b.po, severity: 'urgent', text: n('sup.warn.late', dayDiff(b.due, today), { po: b.po, amount }), ...link }];
    }
    if (state === 'soon') {
      return [{ id: b.po, severity: 'soon', text: t('sup.warn.soon', { po: b.po, amount, date: dayMonth(b.due, lang) }), ...link }];
    }
    return [];
  });
}

export interface HeaderHandlers {
  pay(): void;
  edit(): void;
  archive(): void;
  restore(): void;
}

// headerActions: Create PO is the solid main action (a link to the Purchase
// orders example's Create PO, for this supplier), Pay bills the fast
// outline one while something is owed; Edit and Archive (red, it asks
// first) sit in "...". An archived supplier offers Restore there instead.
export function headerActions(t: T, s: Supplier, owing: boolean, h: HeaderHandlers): DetailActions {
  const last =
    s.status === 'active'
      ? { value: 'archive', label: t('sup.row.archive'), icon: <ArchiveIcon />, destructive: true, onSelect: h.archive }
      : { value: 'restore', label: t('sup.row.restore'), icon: <ArchiveRestoreIcon />, onSelect: h.restore };
  return {
    main: { value: 'newPo', label: t('sup.newPo'), icon: <FilePlusIcon />, href: newPurchaseHref(s.code) },
    others: owing ? [{ value: 'pay', label: t('sup.payBills'), icon: <WalletIcon />, onSelect: h.pay }] : [],
    more: [{ value: 'edit', label: t('sup.row.edit'), icon: <icons.edit />, onSelect: h.edit }, last],
  };
}
