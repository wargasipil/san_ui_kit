import type { Column } from '@wargasipil/san-ui-kit';
import { manufacturerHref } from '../../shared/links';
import { count, type Ctx, dateColumn, money } from './columns';
import { makers, restockPrices, sales, sellingPrices } from './data';
import { ManufacturerLink } from './parts/ManufacturerLink';

type SellingPrice = (typeof sellingPrices)[number];
type RestockPrice = (typeof restockPrices)[number];
type Sale = (typeof sales)[number];
type Maker = (typeof makers)[number];

// The columns of the History tabs and the Manufacturers tab.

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

// openManufacturer opens a manufacturer's page from its row (the link in the
// name cell does the same for the keyboard and a middle click).
export function openManufacturer(m: Maker) {
  location.hash = manufacturerHref(m.code);
}

export function makerColumns({ t }: Ctx): Column<Maker>[] {
  return [
    {
      key: 'name',
      header: t('product.col.maker'),
      value: (m) => m.name,
      cell: (m) => <ManufacturerLink href={manufacturerHref(m.code)} code={m.code} name={m.name} />,
      card: 'title',
    },
    { key: 'role', header: t('product.col.role'), value: (m) => t(`product.maker.${m.role}`), card: 'badge' },
    { key: 'country', header: t('product.col.country'), value: () => t('product.indonesia') },
  ];
}
