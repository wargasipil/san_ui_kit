import { type DetailActions, type DetailTabTree, formatShortDate, icons, type I18n, type WarningItem } from '@wargasipil/san-ui-kit';
import { ArchiveIcon, ArrowLeftRightIcon, CalculatorIcon, LayoutGridIcon, ListChecksIcon, ListIcon } from 'lucide-react';
import type { Account } from './data';
import type { CashKey } from './messages';

// The detail page's tabs, warning and header actions (guidelines section 5,
// "Detail pages", rules 1, 2, 3 and 6).

type T = I18n<CashKey>['t'];

// checkTab is the check tab of an account: reconcile for a bank or wallet,
// count for cash.
export const checkTab = (a: Account) => (a.type === 'cash' ? 'count' : 'reconcile');

// tabsOf: the summary, then the Money group with the statement and its count
// and the check tab, whose count of 1 turns amber when the check is due.
export function tabsOf(t: T, a: Account, movements: number, overdue: boolean): DetailTabTree {
  const check =
    a.type === 'cash'
      ? { value: 'count', label: t('cash.tab.count'), icon: <CalculatorIcon /> }
      : { value: 'reconcile', label: t('cash.tab.reconcile'), icon: <ListChecksIcon /> };
  return [
    { value: 'summary', label: t('cash.tab.summary'), icon: <LayoutGridIcon /> },
    {
      label: t('cash.tab.money'),
      tabs: [
        { value: 'statement', label: t('cash.tab.statement'), icon: <ListIcon />, count: movements },
        { ...check, ...(overdue ? { count: 1, needsAction: true } : {}) },
      ],
    },
  ];
}

// warningsOf: an amber warning while the check is due, linking to its tab.
export function warningsOf({ t, lang }: Pick<I18n<CashKey>, 't' | 'lang'>, a: Account, overdue: boolean): WarningItem[] {
  if (!overdue) return [];
  const date = formatShortDate(a.checked.date, lang);
  return [
    {
      id: 'check',
      severity: 'soon',
      text: t(`cash.warn.${a.type}` as CashKey, { date }),
      linkLabel: t(a.type === 'cash' ? 'cash.warn.count' : 'cash.warn.reconcile'),
      tab: checkTab(a),
    },
  ];
}

export interface HeaderHandlers {
  move(): void;
  record(): void;
  edit(): void;
  archive(): void;
}

// headerActions: Record transaction is the solid main action, Move money the
// fast outline one; Edit and Archive (red, it asks first) sit in "...".
export function headerActions(t: T, h: HeaderHandlers): DetailActions {
  return {
    main: { value: 'record', label: t('cash.record'), icon: <icons.add />, onSelect: h.record },
    others: [{ value: 'move', label: t('cash.moveShort'), icon: <ArrowLeftRightIcon />, onSelect: h.move }],
    more: [
      { value: 'edit', label: t('cash.row.edit'), icon: <icons.edit />, onSelect: h.edit },
      { value: 'archive', label: t('cash.row.archive'), icon: <ArchiveIcon />, destructive: true, onSelect: h.archive },
    ],
  };
}
