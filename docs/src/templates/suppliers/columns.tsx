import { chakra } from '@chakra-ui/react';
import { type Column, type I18n, StatusBadge } from '@wargasipil/san-ui-kit';
import type { Supplier } from './data';
import type { SupplierRow } from './filter';
import type { SupKey } from './messages';
import { ContactCell } from './parts/ContactCell';
import { DebtCell } from './parts/DebtCell';
import { Initials } from './parts/Initials';
import { NameCell } from './parts/NameCell';
import { RowEnd } from './parts/RowEnd';
import { type RowActions, RowMenu } from './parts/RowMenu';

export type SupColumn = 'name' | 'contact' | 'orders' | 'debt' | 'actions';
// The columns a user can hide in the toolbar's "..." menu.
export const optionalColumns = ['contact', 'orders', 'debt'] as const;
export type OptionalColumn = (typeof optionalColumns)[number];

interface ColumnsOptions extends Pick<I18n<SupKey>, 't' | 'n'> {
  actions: RowActions;
  hidden: ReadonlySet<OptionalColumn>;
  // phone: the cards' layout, one card per supplier.
  phone: boolean;
}

export const statusBadge = (s: Supplier, t: I18n<SupKey>['t']) => (
  <StatusBadge
    status={s.status === 'active' ? 'passed' : 'skipped'}
    size="sm"
    label={t(s.status === 'active' ? 'sup.status.active' : 'sup.status.archived')}
  />
);

// debtSort orders by the amount owed.
const debtSort = (r: SupplierRow) => r.debt.amount;

// columnsOf gives the list's columns (guidelines section 6, rule 1): the logo
// and name with the code under it lead, then where the supplier is and its
// phone, its open POs, what the shop owes it (right), and Pay with the "...".
// On phones a card shows the name with "code · city" and the open POs, the
// debt, and the "..." (Pay inside it).
export function columnsOf({ t, n, actions, hidden, phone }: ColumnsOptions): Column<SupplierRow, SupColumn>[] {
  const orders = (r: SupplierRow) => (r.open > 0 ? n('sup.openOrders', r.open) : t('sup.none'));
  if (phone) {
    return [
      {
        key: 'name',
        header: t('sup.col.name'),
        value: (r) => r.s.name,
        cell: (r) => (
          <NameCell
            picture={<Initials name={r.s.name} size="md" />}
            name={r.s.name}
            strong
            mono={false}
            lines={[[r.s.code, r.s.city].filter(Boolean).join(' · '), ...(r.open > 0 ? [orders(r)] : [])]}
          />
        ),
        card: 'title',
      },
      { key: 'debt', header: t('sup.col.debt'), value: debtSort, cell: (r) => <DebtCell debt={r.debt} />, numeric: true, card: 'badge' },
      {
        key: 'actions',
        header: '',
        cell: (r) => <RowMenu s={r.s} actions={actions} withPay={r.debt.amount > 0 && r.s.status === 'active'} />,
        sortable: false,
        card: 'badge',
      },
    ];
  }
  const all: Column<SupplierRow, SupColumn>[] = [
    {
      key: 'name',
      header: t('sup.col.name'),
      value: (r) => r.s.name,
      cell: (r) => <NameCell picture={<Initials name={r.s.name} />} name={r.s.name} lines={[r.s.code]} />,
    },
    { key: 'contact', header: t('sup.col.contact'), value: (r) => r.s.city, cell: (r) => <ContactCell s={r.s} none={t('sup.none')} /> },
    {
      key: 'orders',
      header: t('sup.col.orders'),
      value: (r) => r.open,
      cell: (r) => (
        <chakra.span color={r.open > 0 ? 'ink' : 'ink.muted'} textStyle="sm">
          {orders(r)}
        </chakra.span>
      ),
      descFirst: true,
    },
    { key: 'debt', header: t('sup.col.debt'), value: debtSort, cell: (r) => <DebtCell debt={r.debt} />, numeric: true },
    {
      key: 'actions',
      // The actions column has no heading (its buttons name themselves).
      header: '',
      cell: (r) => <RowEnd row={r} actions={actions} />,
      sortable: false,
      width: '8rem',
    },
  ];
  return all.filter((c) => !hidden.has(c.key as OptionalColumn));
}
