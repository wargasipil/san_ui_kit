import { chakra } from '@chakra-ui/react';
import { type Column, formatMoney, type I18n, StatusBadge } from '@wargasipil/san-ui-kit';
import type { PoStatus, PurchaseOrder } from './data';
import type { BoughtMedicine } from './medicines';
import type { SupKey } from './messages';
import { NameCell } from './parts/NameCell';
import { dateText } from './words';

// The columns of the Orders (PO) and Medicines & prices tabs (Detail pages
// rule 7). Every column sorts.

type Words = Pick<I18n<SupKey>, 't' | 'lang'>;

const poBadge: Record<PoStatus, 'pending' | 'passed' | 'skipped'> = { sent: 'pending', received: 'passed', cancelled: 'skipped' };

const mono = (text: string) => (
  <chakra.span fontFamily="mono" textStyle="sm" color="ink">
    {text}
  </chakra.span>
);

const money = (n: number, lang: Words['lang']) => (
  <chakra.span whiteSpace="nowrap" fontVariantNumeric="tabular-nums">
    {formatMoney(n, lang)}
  </chakra.span>
);

export type OrderColumn = 'no' | 'date' | 'items' | 'status' | 'total';

// orderColumns: the PO number, the day it was ordered, how many medicines,
// its status and its total (right).
export function orderColumns({ t, lang }: Words): Column<PurchaseOrder, OrderColumn>[] {
  return [
    { key: 'no', header: t('sup.ord.col.no'), value: (o) => o.no, cell: (o) => mono(o.no), card: 'title' },
    {
      key: 'date',
      header: t('sup.ord.col.date'),
      value: (o) => o.ordered.year * 10_000 + o.ordered.month * 100 + o.ordered.day,
      cell: (o) => dateText(o.ordered, lang),
    },
    { key: 'items', header: t('sup.ord.col.items'), value: (o) => o.items, numeric: true, card: 'hidden' },
    {
      key: 'status',
      header: t('sup.ord.col.status'),
      value: (o) => o.status,
      cell: (o) => <StatusBadge status={poBadge[o.status]} size="sm" label={t(`sup.ord.status.${o.status}`)} />,
      card: 'badge',
    },
    { key: 'total', header: t('sup.ord.col.total'), value: (o) => o.total, cell: (o) => money(o.total, lang), numeric: true },
  ];
}

export type PriceColumn = 'name' | 'price' | 'last';

// priceColumns: the medicine with its SKU, the last price paid (right) and
// the day of that purchase.
export function priceColumns({ t, lang }: Words): Column<BoughtMedicine, PriceColumn>[] {
  return [
    {
      key: 'name',
      header: t('sup.med.col.name'),
      value: (m) => m.name,
      cell: (m) => <NameCell name={m.name} lines={[m.sku]} />,
      card: 'title',
    },
    { key: 'price', header: t('sup.med.col.price'), value: (m) => m.price, cell: (m) => money(m.price, lang), numeric: true },
    {
      key: 'last',
      header: t('sup.med.col.last'),
      value: (m) => m.last.year * 10_000 + m.last.month * 100 + m.last.day,
      cell: (m) => dateText(m.last, lang),
    },
  ];
}
