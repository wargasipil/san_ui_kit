import { DataTable, useT } from '@wargasipil/san-ui-kit';
import { DownloadIcon } from 'lucide-react';
import { buySuppliers, type BuyUnit, buyUnits, SheetChoices } from '../buying';
import { type AgrFilter, filterCount, noFilter } from '../filter';
import type { AgrPageKey } from '../messages';
import { unitText } from '../words';

export interface PhoneFiltersProps {
  filter: AgrFilter;
  onChange(f: AgrFilter): void;
  onExport(): void;
}

// PhoneFilters is the phone toolbar's one filter button and its sheet: the
// supplier and the unit (they apply at once), the sort, Export CSV.
export function PhoneFilters({ filter, onChange, onExport }: PhoneFiltersProps) {
  const { t } = useT<AgrPageKey>();
  return (
    <DataTable.FilterSheet
      count={filterCount(filter)}
      onReset={() => onChange(noFilter)}
      actions={[{ value: 'export', label: t('agr.export'), icon: <DownloadIcon />, onSelect: onExport }]}
    >
      <DataTable.FilterSheetSection title={t('agr.filterSupplier')}>
        <SheetChoices
          options={[{ value: '', label: t('agr.filterAny') }, ...buySuppliers.map((s) => ({ value: s.code, label: s.name }))]}
          value={filter.supplier ?? ''}
          onChange={(v) => onChange({ ...filter, supplier: v || null })}
          testId="sheet-supplier"
        />
      </DataTable.FilterSheetSection>
      <DataTable.FilterSheetSection title={t('agr.filterUnit')}>
        <SheetChoices<BuyUnit | ''>
          options={[{ value: '', label: t('agr.filterAny') }, ...buyUnits.map((u) => ({ value: u, label: unitText(t, u) }))]}
          value={filter.unit ?? ''}
          onChange={(v) => onChange({ ...filter, unit: v || null })}
          testId="sheet-unit"
        />
      </DataTable.FilterSheetSection>
    </DataTable.FilterSheet>
  );
}
