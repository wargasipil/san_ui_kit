import { formatMoney, type Column, type I18n } from '@wargasipil/san-ui-kit';
import { productHref } from '../../shared/links';
import type { Category, Medicine } from './data';
import type { CatKey } from './messages';
import { MedicineThumb } from './parts/MedicineThumb';
import { NameCell } from './parts/NameCell';
import { StockCell } from './parts/StockCell';

export type MedColumn = 'name' | 'category' | 'stock' | 'price';

interface MedicineColumnsOptions extends Pick<I18n<CatKey>, 't' | 'lang'> {
  // subs are a group's sub-categories: a group's tab adds a column with the
  // sub-category each medicine sits in. Empty on a sub-category.
  subs: readonly Category[];
}

// medicineColumns are the Medicines tab's columns (Detail pages rule 7): the
// picture and name with the SKU under it (a link to the Products example's
// page of that SKU), on a group
// the sub-category, the stock with its Low / Out badge and the price. Every
// column sorts.
export function medicineColumns({ t, lang, subs }: MedicineColumnsOptions): Column<Medicine, MedColumn>[] {
  const subName = (m: Medicine) => subs.find((s) => s.id === m.category)?.name ?? t('cat.none');
  return [
    {
      key: 'name',
      header: t('cat.med.col.name'),
      value: (m) => m.name,
      cell: (m) => <NameCell picture={<MedicineThumb />} name={m.name} sku={m.sku} href={productHref(m.sku)} />,
      card: 'title',
    },
    ...(subs.length > 0
      ? [{ key: 'category', header: t('cat.med.col.category'), value: subName } satisfies Column<Medicine, MedColumn>]
      : []),
    {
      key: 'stock',
      header: t('cat.med.col.stock'),
      value: (m) => m.stock,
      cell: (m) => <StockCell med={m} />,
      numeric: true,
      card: 'badge',
    },
    { key: 'price', header: t('cat.med.col.price'), value: (m) => m.price, cell: (m) => formatMoney(m.price, lang), numeric: true },
  ];
}
