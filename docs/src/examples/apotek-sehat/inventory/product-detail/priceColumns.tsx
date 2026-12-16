import type { Column } from '@wargasipil/san-ui-kit';
import { count, type Ctx, money } from './columns';
import { bulkPrices, discounts, units } from './data';
import { dateText, ymdKey } from './format';

type Unit = (typeof units)[number];
type Bulk = (typeof bulkPrices)[number];
type Discount = (typeof discounts)[number];

// The columns of the Prices tabs.

const unitName = (t: Ctx['t'], unit: Unit['unit']) =>
  unit === 'tablet' ? t('product.tablet') : unit === 'strip' ? t('product.strip') : t('product.box');

const percent = <R,>(key: string, header: string, pick: (r: R) => number): Column<R> => ({
  key,
  header,
  value: pick,
  cell: (r) => `${pick(r)}%`,
  numeric: true,
});

export function unitColumns({ t, lang }: Ctx): Column<Unit>[] {
  return [
    {
      key: 'unit',
      header: t('product.col.unit'),
      value: (u) => u.perBase,
      cell: (u) => (u.perBase === 1 ? `${unitName(t, u.unit)} (${t('product.base')})` : unitName(t, u.unit)),
      card: 'title',
    },
    count<Unit>('perBase', t('product.col.perBase'), (u) => u.perBase, lang),
    money<Unit>('price', t('product.col.price'), (u) => u.price),
    percent<Unit>('margin', t('product.col.margin'), (u) => u.margin),
  ];
}

export function bulkColumns({ t, lang }: Ctx): Column<Bulk>[] {
  return [
    { key: 'unit', header: t('product.col.unit'), value: (b) => unitName(t, b.unit), card: 'title' },
    count<Bulk>('minQty', t('product.col.minQty'), (b) => b.minQty, lang),
    money<Bulk>('price', t('product.col.price'), (b) => b.price),
  ];
}

export function discountColumns({ t, lang }: Ctx): Column<Discount>[] {
  return [
    { key: 'name', header: t('product.col.name'), value: (d) => t(`product.discount.${d.id}`), card: 'title' },
    percent<Discount>('discount', t('product.col.discount'), (d) => d.percent),
    {
      key: 'period',
      header: t('product.col.period'),
      value: (d) => ymdKey(d.from),
      cell: (d) => `${dateText(d.from, lang)} – ${dateText(d.to, lang)}`,
    },
  ];
}
