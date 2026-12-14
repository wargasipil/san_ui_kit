import { DataTable, useT } from '@wargasipil/san-ui-kit';
import { DownloadIcon } from 'lucide-react';
import { SheetChoices } from '../sheetChips';
import type { StkKey } from '../messages';
import { type Period, periods } from '../movementFilter';
import type { FilterGroup } from './FilterMenu';

export interface PhoneFiltersProps {
  // period is the movements' period (none on Batches).
  period?: { value: Period; onChange(p: Period): void };
  // groups are the filters, one section each with "Any" first: the
  // toolbar's Filter groups, then the batch or medicine a link opened the
  // page on (tap "Any" to drop it).
  groups: readonly FilterGroup[];
  // count is the badge: the filters on, the period when it is not today.
  count: number;
  onReset(): void;
  onExport(): void;
}

// PhoneFilters is the phone toolbar's one filter button and its sheet: the
// period, the filters (they apply at once), the sort and Export. From md on
// it shows nothing; the toolbar's period, Filter and "..." show instead.
export function PhoneFilters({ period, groups, count, onReset, onExport }: PhoneFiltersProps) {
  const { t } = useT<StkKey>();
  return (
    <DataTable.FilterSheet
      count={count}
      onReset={onReset}
      actions={[{ value: 'export', label: t('stk.export'), icon: <DownloadIcon />, onSelect: onExport }]}
    >
      {period && (
        <DataTable.FilterSheetSection title={t('stk.mov.period')}>
          <SheetChoices
            options={periods.map((p) => ({ value: p, label: t(`stk.period.${p}`) }))}
            value={period.value}
            onChange={period.onChange}
            testId="sheet-period"
          />
        </DataTable.FilterSheetSection>
      )}
      {groups.map((g, i) => (
        <DataTable.FilterSheetSection key={g.name} title={g.name}>
          <SheetChoices
            options={[{ value: '', label: t('stk.filterAny') }, ...g.options]}
            value={g.value}
            onChange={(v) => g.onChange(v || null)}
            testId={`sheet-filter-${i}`}
          />
        </DataTable.FilterSheetSection>
      ))}
    </DataTable.FilterSheet>
  );
}
