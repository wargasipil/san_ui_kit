import { DataTable, useT } from '@wargasipil/san-ui-kit';
import { DownloadIcon } from 'lucide-react';
import { buySuppliers, SheetChoices } from '../buying';
import { type Period, periods } from '../filter';
import type { PoKey } from '../messages';

export interface PhoneFiltersProps {
  period: Period;
  onPeriod(p: Period): void;
  supplier: string | null;
  onSupplier(code: string | null): void;
  onExport(): void;
}

// PhoneFilters is the phone toolbar's one filter button and its sheet: the
// period and the supplier (they apply at once), the sort, Export CSV. Its
// badge counts the supplier and a period other than this month.
export function PhoneFilters({ period, onPeriod, supplier, onSupplier, onExport }: PhoneFiltersProps) {
  const { t } = useT<PoKey>();
  return (
    <DataTable.FilterSheet
      count={(period !== 'month' ? 1 : 0) + (supplier ? 1 : 0)}
      onReset={() => {
        onPeriod('month');
        onSupplier(null);
      }}
      actions={[{ value: 'export', label: t('po.export'), icon: <DownloadIcon />, onSelect: onExport }]}
    >
      <DataTable.FilterSheetSection title={t('po.period')}>
        <SheetChoices
          options={periods.map((p) => ({ value: p, label: t(`po.period.${p}`) }))}
          value={period}
          onChange={onPeriod}
          testId="sheet-period"
        />
      </DataTable.FilterSheetSection>
      <DataTable.FilterSheetSection title={t('po.filterSupplier')}>
        <SheetChoices
          options={[{ value: '', label: t('po.filterAny') }, ...buySuppliers.map((s) => ({ value: s.code, label: s.name }))]}
          value={supplier ?? ''}
          onChange={(v) => onSupplier(v || null)}
          testId="sheet-supplier"
        />
      </DataTable.FilterSheetSection>
    </DataTable.FilterSheet>
  );
}
