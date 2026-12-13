import type { Column } from '@wargasipil/san-ui-kit';
import { count, type Ctx, dateColumn, money } from './columns';
import { makers, restockPrices, sales, sellingPrices } from './data';

type SellingPrice = (typeof sellingPrices)[number];
type RestockPrice = (typeof restockPrices)[number];
type Sale = (typeof sales)[number];
type Maker = (typeof makers)[number];

// The columns of the History tabs and the Makers tab.

export function sellingPriceColumns(ctx: Ctx): Column<SellingPrice>[] {
  const { t } = ctx;
  return [
    dateColumn<SellingPrice>(ctx),
    money<SellingPrice>('oldPrice', t('product.col.oldPrice'), (p) => p.oldPrice),
    money<SellingPrice>('newPrice', t('product.col.newPrice'), (p) => p.newPrice),
    { key: 'by', header: t('product.col.by'), value: (p) => p.by },
  ];
}

export function restockPriceColumns(ctx: Ctx): Column<RestockPrice>[] {
  const { t } = ctx;
  return [
    dateColumn<RestockPrice>(ctx),
    { key: 'supplier', header: t('product.col.supplier'), value: (p) => p.supplier },
    money<RestockPrice>('cost', t('product.col.cost'), (p) => p.cost),
  ];
}

export function saleColumns(ctx: Ctx): Column<Sale>[] {
  const { t, lang } = ctx;
  return [
    dateColumn<Sale>(ctx),
    { key: 'invoice', header: t('product.col.invoice'), value: (s) => s.invoice },
    count<Sale>('qty', t('product.col.qty'), (s) => s.qty, lang),
    money<Sale>('total', t('product.col.total'), (s) => s.total),
  ];
}

export function makerColumns({ t }: Ctx): Column<Maker>[] {
  return [
    { key: 'name', header: t('product.col.maker'), value: (m) => m.name, card: 'title' },
    { key: 'role', header: t('product.col.role'), value: (m) => t(`product.maker.${m.role}`), card: 'badge' },
    { key: 'country', header: t('product.col.country'), value: () => t('product.indonesia') },
  ];
}
