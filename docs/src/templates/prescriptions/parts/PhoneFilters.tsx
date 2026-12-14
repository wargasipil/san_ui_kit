import { DataTable, useT } from '@wargasipil/san-ui-kit';
import { DownloadIcon } from 'lucide-react';
import { SheetChoices } from '../selling';
import type { RxPageKey } from '../messages';

export interface PhoneFiltersProps {
  doctors: readonly string[];
  doctor: string | null;
  onDoctor(d: string | null): void;
  onExport(): void;
}

// PhoneFilters is the phone toolbar's one filter button and its sheet: the
// doctor (applies at once), the sort, Export CSV.
export function PhoneFilters({ doctors, doctor, onDoctor, onExport }: PhoneFiltersProps) {
  const { t } = useT<RxPageKey>();
  return (
    <DataTable.FilterSheet
      count={doctor ? 1 : 0}
      onReset={() => onDoctor(null)}
      actions={[{ value: 'export', label: t('rx.export'), icon: <DownloadIcon />, onSelect: onExport }]}
    >
      <DataTable.FilterSheetSection title={t('rx.filterDoctor')}>
        <SheetChoices
          options={[{ value: '', label: t('rx.filterAny') }, ...doctors.map((d) => ({ value: d, label: d }))]}
          value={doctor ?? ''}
          onChange={(v) => onDoctor(v || null)}
          testId="sheet-doctor"
        />
      </DataTable.FilterSheetSection>
    </DataTable.FilterSheet>
  );
}
