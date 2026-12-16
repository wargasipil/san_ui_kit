import { chakra } from '@chakra-ui/react';
import { type Column, formatMoney, type I18n } from '@wargasipil/san-ui-kit';
import { attentionKey, type CustomerRow, dayOf, lastKey, needsAttention } from './ledger';
import type { CustKey } from './messages';
import { AttentionCell } from './parts/AttentionCell';
import { PersonCell } from './parts/PersonCell';
import { type RowActions, RowMenu } from './parts/RowMenu';
import { dateText } from './words';

export type CustColumn = 'name' | 'last' | 'count' | 'spent' | 'attention' | 'actions';
// The columns a user can hide in the toolbar's "..." menu.
export const optionalColumns = ['last', 'count', 'spent', 'attention'] as const;
export type OptionalColumn = (typeof optionalColumns)[number];

interface ColumnsOptions extends Pick<I18n<CustKey>, 't' | 'n' | 'lang'> {
  actions: RowActions;
  hidden: ReadonlySet<OptionalColumn>;
  // phone: the cards' layout, one card per customer.
  phone: boolean;
}

// columnsOf gives the list's columns (guidelines section 6, rule 1): the
// initials and name with its BPJS / NPWP badge and the phone under it lead,
// then the last purchase, the number of purchases and the spending of the
// last twelve months (right, bold), what needs attention, and the "...". On
// phones a card shows the name with the phone, "last ... · N purchases" and
// what needs attention under it, and the "...".
export function columnsOf({ t, n, lang, actions, hidden, phone }: ColumnsOptions): Column<CustomerRow, CustColumn>[] {
  const last = (r: CustomerRow) => (r.stats.last ? dateText(dayOf(r.stats.last.at), lang) : t('cust.none'));
  const menu: Column<CustomerRow, CustColumn> = {
    key: 'actions',
    // The "..." column has no heading (the menu button names itself).
    header: '',
    cell: (r) => <RowMenu c={r.c} actions={actions} />,
    sortable: false,
    width: '3rem',
    card: 'badge',
  };
  if (phone) {
    return [
      {
        key: 'name',
        header: t('cust.col.name'),
        value: (r) => r.c.name,
        cell: (r) => (
          <PersonCell
            c={r.c}
            size="md"
            lines={[
              r.c.phone,
              [t('cust.lastShort', { date: last(r) }), n('cust.countShort', r.stats.count)].join(' · '),
              ...(needsAttention(r) ? [<AttentionCell key="attention" row={r} />] : []),
            ]}
          />
        ),
        card: 'title',
      },
      { key: 'last', header: t('cust.col.last'), value: lastKey, card: 'hidden' },
      { key: 'attention', header: t('cust.col.attention'), value: attentionKey, card: 'hidden' },
      menu,
    ];
  }
  const all: Column<CustomerRow, CustColumn>[] = [
    { key: 'name', header: t('cust.col.name'), value: (r) => r.c.name, cell: (r) => <PersonCell c={r.c} lines={[r.c.phone]} /> },
    { key: 'last', header: t('cust.col.last'), value: lastKey, cell: last, descFirst: true },
    { key: 'count', header: t('cust.col.count'), value: (r) => r.stats.count, numeric: true },
    {
      key: 'spent',
      header: t('cust.col.spent'),
      value: (r) => r.stats.total,
      cell: (r) => (
        <chakra.span fontWeight="bold" color="ink" whiteSpace="nowrap" fontVariantNumeric="tabular-nums">
          {formatMoney(r.stats.total, lang)}
        </chakra.span>
      ),
      numeric: true,
    },
    { key: 'attention', header: t('cust.col.attention'), value: attentionKey, cell: (r) => <AttentionCell row={r} />, descFirst: true },
    menu,
  ];
  return all.filter((c) => !hidden.has(c.key as OptionalColumn));
}
