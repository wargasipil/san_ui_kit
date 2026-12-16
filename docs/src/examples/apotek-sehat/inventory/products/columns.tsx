import { formatMoney, type Column, type I18n } from '@wargasipil/san-ui-kit';
import { productHref } from '../../shared/links';
import { categoryName } from './choices';
import type { Product } from './data';
import type { ProdKey } from './messages';
import { ExpiryCell } from './parts/ExpiryCell';
import { MedicineThumb } from './parts/MedicineThumb';
import { NameCell } from './parts/NameCell';
import { type RowActions, RowMenu } from './parts/RowMenu';
import { StockCell } from './parts/StockCell';

export type ProdColumn = 'name' | 'category' | 'unit' | 'stock' | 'price' | 'expiry' | 'actions';
// The columns a user can hide in the toolbar's "..." menu.
export const optionalColumns = ['category', 'unit', 'price', 'expiry'] as const;
export type OptionalColumn = (typeof optionalColumns)[number];

interface ColumnsOptions extends Pick<I18n<ProdKey>, 't' | 'lang'> {
  actions: RowActions;
  hidden: ReadonlySet<OptionalColumn>;
  // phone: the cards' layout, one card per medicine.
  phone: boolean;
}

const baseUnit = (p: Product) => p.units[0]?.name ?? '';
const basePrice = (p: Product) => p.units[0]?.price ?? 0;
const expirySort = (p: Product) => (p.expiry ? p.expiry.year * 10_000 + p.expiry.month * 100 + p.expiry.day : null);

// columnsOf gives the list's columns (guidelines section 6, rule 1): the
// picture and name with the SKU under it, the sub-category, the base unit,
// the stock (right, with a Low / Out badge), the base unit's price and the
// nearest expiry (with a badge under three months), then the "...". On
// phones a card shows the name with the category and "price per unit" and
// the expiry under it, the stock badge and the "...".
export function columnsOf({ t, lang, actions, hidden, phone }: ColumnsOptions): Column<Product, ProdColumn>[] {
  const price = (p: Product) => formatMoney(basePrice(p), lang);
  const menu: Column<Product, ProdColumn> = {
    key: 'actions',
    // The "..." column has no heading (the menu button names itself).
    header: '',
    cell: (p) => <RowMenu p={p} actions={actions} />,
    sortable: false,
    width: '3rem',
    card: 'badge',
  };
  const name = (lines: (p: Product) => string[]): Column<Product, ProdColumn> => ({
    key: 'name',
    header: t('prod.col.name'),
    value: (p) => p.name,
    cell: (p) => <NameCell picture={<MedicineThumb />} name={p.name} sku={p.sku} href={productHref(p.sku)} lines={lines(p)} />,
    card: 'title',
  });
  const stock: Column<Product, ProdColumn> = {
    key: 'stock',
    header: t('prod.col.stock'),
    value: (p) => p.stock,
    cell: (p) => <StockCell p={p} />,
    numeric: true,
    card: 'badge',
  };
  if (phone) {
    const line = (p: Product) => [categoryName(p.category), `${price(p)} ${t('prod.perUnit', { unit: baseUnit(p).toLocaleLowerCase(lang) })}`];
    return [
      name(line),
      { key: 'expiry', header: t('prod.col.expiry'), value: expirySort, cell: (p) => <ExpiryCell expiry={p.expiry} />, card: 'meta' },
      stock,
      menu,
    ];
  }
  const all: Column<Product, ProdColumn>[] = [
    name(() => []),
    { key: 'category', header: t('prod.col.category'), value: (p) => categoryName(p.category) },
    { key: 'unit', header: t('prod.col.unit'), value: baseUnit },
    stock,
    { key: 'price', header: t('prod.col.price'), value: basePrice, cell: price, numeric: true },
    { key: 'expiry', header: t('prod.col.expiry'), value: expirySort, cell: (p) => <ExpiryCell expiry={p.expiry} /> },
    menu,
  ];
  return all.filter((c) => !hidden.has(c.key as OptionalColumn));
}
