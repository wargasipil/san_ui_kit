import { type DetailActions, type DetailTabTree, formatMoney, type I18n, icons, type WarningItem, type Ymd } from '@wargasipil/san-ui-kit';
import { ArchiveIcon, FileTextIcon, LayoutGridIcon, ShoppingCartIcon, WalletIcon } from 'lucide-react';
import type { Customer } from './data';
import { dayDiff, isLate, leftOf, type Receivable } from './ledger';
import type { CustKey } from './messages';
import { allergyOf, allergyWarning, dayMonth } from './words';

// A customer's tabs, warnings and header actions (guidelines section 5,
// "Detail pages", rules 1, 2, 3 and 6).

type T = I18n<CustKey>['t'];

export interface TabCounts {
  purchases: number;
  prescriptions: number;
  // owed is how many credit purchases are still open (the count turns amber).
  owed: number;
}

// tabsOf: the summary, the History group (purchases, prescriptions), then
// the Money group with what the customer still owes.
export function tabsOf(t: T, c: TabCounts): DetailTabTree {
  return [
    { value: 'summary', label: t('cust.tab.summary'), icon: <LayoutGridIcon /> },
    {
      label: t('cust.tab.history'),
      tabs: [
        { value: 'purchases', label: t('cust.tab.purchases'), icon: <ShoppingCartIcon />, count: c.purchases },
        { value: 'prescriptions', label: t('cust.tab.prescriptions'), icon: <FileTextIcon />, count: c.prescriptions },
      ],
    },
    {
      label: t('cust.tab.money'),
      tabs: [
        {
          value: 'receivables',
          label: t('cust.tab.receivables'),
          icon: <WalletIcon />,
          ...(c.owed > 0 ? { count: c.owed, needsAction: true } : {}),
        },
      ],
    },
  ];
}

// warningsOf: a red warning for an allergy in the customer's note (on every
// tab, before anything is sold), and an amber one while money is owed,
// linking to the Owed tab. The bar shows the red one first.
export function warningsOf(
  { t, n, lang }: Pick<I18n<CustKey>, 't' | 'n' | 'lang'>,
  c: Customer,
  owed: readonly Receivable[],
  today: Ymd,
): WarningItem[] {
  const out: WarningItem[] = [];
  const allergy = allergyOf(c.note);
  if (allergy) out.push({ id: 'allergy', severity: 'urgent', text: allergyWarning(allergy, t) });
  if (owed.length > 0) {
    const amount = formatMoney(owed.reduce((sum, r) => sum + leftOf(r), 0), lang);
    const first = owed[0];
    const text = isLate(first, today)
      ? n('cust.warn.owedLate', dayDiff(first.due, today), { amount })
      : t('cust.warn.owed', { amount, date: dayMonth(first.due, lang) });
    out.push({ id: 'owed', severity: 'soon', text, linkLabel: t('cust.warn.owedLink'), tab: 'receivables' });
  }
  return out;
}

export interface HeaderHandlers {
  sell(): void;
  edit(): void;
  archive(): void;
}

// headerActions: Sell to this customer is the solid main action, Edit the
// outline one; Archive (red, it asks first) sits in "...".
export function headerActions(t: T, h: HeaderHandlers): DetailActions {
  return {
    main: { value: 'sell', label: t('cust.row.sell'), icon: <ShoppingCartIcon />, onSelect: h.sell },
    others: [{ value: 'edit', label: t('cust.edit'), icon: <icons.edit />, onSelect: h.edit }],
    more: [{ value: 'archive', label: t('cust.row.archive'), icon: <ArchiveIcon />, destructive: true, onSelect: h.archive }],
  };
}
