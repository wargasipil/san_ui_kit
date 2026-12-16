import { chakra, Text } from '@chakra-ui/react';
import { type Column, formatHm, type I18n, StatusBadge } from '@wargasipil/san-ui-kit';
import { customerOf, medicineOf } from '../../shared/selling/data';
import { type Sale, saleTotal } from '../../shared/selling/sales';
import { dayMonth, money, payText, statusText, statusTone, unitText } from '../../shared/selling/words';
import type { OrdersKey } from './messages';
import { RowActions } from './parts/RowActions';
import type { SaleActions } from './parts/RowMenu';

export type OrdColumn = 'no' | 'customer' | 'items' | 'pay' | 'total' | 'status' | 'actions';

interface ColumnsOptions extends Pick<I18n<OrdersKey>, 't' | 'lang'> {
  actions: SaleActions;
}

// itemsText is the sale's medicines in one line: one medicine with its
// quantity ("Amlodipine 5 mg ×20 strip"), else the first two and "+1".
export function itemsText(t: I18n<OrdersKey>['t'], s: Sale): string {
  if (s.lines.length === 1) {
    const l = s.lines[0];
    const m = medicineOf(l.sku);
    return l.qty > 1 ? t('ord.qtyOne', { name: m.name, n: l.qty, unit: unitText(t, m.unit) }) : m.name;
  }
  const names = s.lines.slice(0, 2).map((l) => medicineOf(l.sku).name).join(', ');
  return s.lines.length > 2 ? `${names} ${t('ord.moreItems', { n: s.lines.length - 2 })}` : names;
}

// columnsOf gives the orders table (guidelines section 6, rule 1): the
// number with the time and cashier under it, the customer, the medicines,
// the payment, the total and the status; finished sales end with the fast
// button Receipt and every row with its "...". Phones use phoneColumnsOf
// (the mockup's sale cards).
export function columnsOf({ t, lang, actions }: ColumnsOptions): Column<Sale, OrdColumn>[] {
  const when = (s: Sale) => t('ord.when', { date: dayMonth(s.date, lang), time: formatHm(s.time), cashier: s.cashier });
  return [
    {
      key: 'no',
      header: t('ord.col.no'),
      value: (s) => s.no,
      descFirst: true,
      cell: (s) => (
        <chakra.span display="block">
          <chakra.span fontFamily="mono" textStyle="sm" color="ink">
            {s.no}
          </chakra.span>
          <Text textStyle="xs" color="ink.muted">
            {when(s)}
          </Text>
        </chakra.span>
      ),
      card: 'title',
      width: '11rem',
    },
    {
      key: 'customer',
      header: t('ord.col.customer'),
      value: (s) => customerOf(s.customer)?.name ?? '',
      cell: (s) => customerOf(s.customer)?.name ?? '—',
      card: 'meta',
    },
    { key: 'items', header: t('ord.col.items'), value: (s) => itemsText(t, s), card: 'meta' },
    { key: 'pay', header: t('ord.col.pay'), value: (s) => payText(t, s.pay), card: 'hidden' },
    {
      key: 'total',
      header: t('ord.col.total'),
      value: (s) => saleTotal(s),
      cell: (s) => <chakra.span fontWeight="semibold">{money(saleTotal(s), lang)}</chakra.span>,
      numeric: true,
      card: 'meta',
    },
    {
      key: 'status',
      header: t('ord.col.status'),
      value: (s) => statusText(t, s.status),
      cell: (s) => <StatusBadge status={statusTone(s.status)} label={statusText(t, s.status)} size="sm" />,
      card: 'badge',
    },
    {
      key: 'actions',
      header: '',
      sortable: false,
      cell: (s) => <RowActions s={s} actions={actions} />,
      card: 'badge',
      width: '8rem',
    },
  ];
}
