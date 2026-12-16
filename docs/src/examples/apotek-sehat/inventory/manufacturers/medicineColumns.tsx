import type { Column, I18n } from '@wargasipil/san-ui-kit';
import type { Medicine } from './data';
import { rupiah } from './format';
import type { MfKey } from './messages';
import { MedicineThumb } from './parts/MedicineThumb';
import { NameCell } from './parts/NameCell';
import { StockCell } from './parts/StockCell';

type MedColumn = 'name' | 'price' | 'stock';

// medicineColumns are the Medicines tab's columns (Detail pages rule 7): the
// picture and name with the SKU under it, the price, the ready stock with
// its Low / Out badge. Every column sorts.
export function medicineColumns({ t }: Pick<I18n<MfKey>, 't'>): Column<Medicine, MedColumn>[] {
  return [
    {
      key: 'name',
      header: t('mf.med.col.name'),
      value: (m) => m.name,
      cell: (m) => <NameCell picture={<MedicineThumb />} name={m.name} lines={[m.sku]} />,
      card: 'title',
    },
    { key: 'price', header: t('mf.med.col.price'), value: (m) => m.price, cell: (m) => rupiah(m.price), numeric: true },
    {
      key: 'stock',
      header: t('mf.med.col.stock'),
      value: (m) => m.stock,
      cell: (m) => <StockCell med={m} />,
      numeric: true,
      card: 'badge',
    },
  ];
}
