import { chakra } from '@chakra-ui/react';
import { type Column, formatMoney, type I18n, StatusBadge } from '@wargasipil/san-ui-kit';
import type { PoStatus, PurchaseOrder } from './data';
import type { BuyUnit } from '../../shared/buying/data';
import { agreedOf, type BoughtMedicine } from './medicines';
import type { SupKey } from './messages';
import { NameCell } from './parts/NameCell';
import { PoLink } from './parts/PoLink';
import { dateText } from './words';

// The columns of the Orders (PO) and Medicines & prices tabs (Detail pages
// rule 7). Every column sorts.

type Words = Pick<I18n<SupKey>, 't' | 'lang'>;

const poBadge: Record<PoStatus, 'pending' | 'passed' | 'skipped'> = { sent: 'pending', received: 'passed', cancelled: 'skipped' };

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
    { key: 'no', header: t('sup.ord.col.no'), value: (o) => o.no, cell: (o) => <PoLink no={o.no} />, card: 'title' },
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

export type PriceColumn = 'name' | 'price' | 'agreed' | 'last';

// priceColumns: the medicine with its SKU, the last price paid (right, red
// when above the agreed price), the price agreed with the supplier (right,
// when there is an agreement in force) and the day of the last purchase.
export function priceColumns({ t, lang, code }: Words & { code: string }): Column<BoughtMedicine, PriceColumn>[] {
  const per = (price: number, unit: BuyUnit) => t('sup.med.per', { price: formatMoney(price, lang), unit: t(`sup.unit.${unit}`) });
  const over = (m: BoughtMedicine) => {
    const a = agreedOf(code, m.sku);
    return a !== undefined && a.unit === m.unit && m.price > a.price;
  };
  return [
    {
      key: 'name',
      header: t('sup.med.col.name'),
      value: (m) => m.name,
      cell: (m) => <NameCell name={m.name} lines={[m.sku]} />,
      card: 'title',
    },
    {
      key: 'price',
      header: t('sup.med.col.price'),
      value: (m) => m.price,
      cell: (m) => (
        <chakra.span whiteSpace="nowrap" fontVariantNumeric="tabular-nums" color={over(m) ? 'red.fg' : undefined}>
          {per(m.price, m.unit)}
        </chakra.span>
      ),
      numeric: true,
    },
    {
      key: 'agreed',
      header: t('sup.med.col.agreed'),
      value: (m) => agreedOf(code, m.sku)?.price ?? 0,
      cell: (m) => {
        const a = agreedOf(code, m.sku);
        return a ? (
          <chakra.span whiteSpace="nowrap" fontVariantNumeric="tabular-nums">
            {per(a.price, a.unit)}
          </chakra.span>
        ) : (
          '—'
        );
      },
      numeric: true,
    },
    {
      key: 'last',
      header: t('sup.med.col.last'),
      value: (m) => m.last.year * 10_000 + m.last.month * 100 + m.last.day,
      cell: (m) => dateText(m.last, lang),
    },
  ];
}
