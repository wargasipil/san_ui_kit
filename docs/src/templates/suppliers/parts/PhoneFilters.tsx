import { Flex } from '@chakra-ui/react';
import { DataTable, icons, useT } from '@wargasipil/san-ui-kit';
import { SheetChip, SheetChoices } from '../sheetChips';
import type { SupStatus } from '../data';
import { type DebtFilter, debtFilters, filterCount, noFilter, type SupFilter } from '../filter';
import type { SupKey } from '../messages';

const statuses: SupStatus[] = ['active', 'archived'];

export interface PhoneFiltersProps {
  filter: SupFilter;
  onChange(f: SupFilter): void;
  onExport(): void;
}

// PhoneFilters is the phone toolbar's one filter button and its sheet: the
// status (either or both), the debt, the sort and Export CSV. A tap applies
// at once; the badge counts the filters on, like the desktop Filter button.
// From md on it shows nothing.
export function PhoneFilters({ filter, onChange, onExport }: PhoneFiltersProps) {
  const { t } = useT<SupKey>();
  const toggle = (s: SupStatus, on: boolean) => {
    const next = on ? [...filter.statuses, s] : filter.statuses.filter((x) => x !== s);
    // Both statuses are the same as no status filter.
    onChange({ ...filter, statuses: next.length === statuses.length ? [] : next });
  };
  return (
    <DataTable.FilterSheet
      count={filterCount(filter)}
      onReset={() => onChange(noFilter)}
      actions={[{ value: 'export', label: t('sup.exportCsv'), icon: <icons.download />, onSelect: onExport }]}
    >
      <DataTable.FilterSheetSection title={t('sup.filterStatus')}>
        <Flex gap="2" wrap="wrap">
          {statuses.map((s) => (
            <SheetChip
              key={s}
              rounded="full"
              on={filter.statuses.includes(s)}
              onChange={(on) => toggle(s, on)}
              data-testid={`sheet-status-${s}`}
            >
              {t(`sup.status.${s}`)}
            </SheetChip>
          ))}
        </Flex>
      </DataTable.FilterSheetSection>
      <DataTable.FilterSheetSection title={t('sup.filterDebt')}>
        <SheetChoices<DebtFilter>
          options={debtFilters.map((v) => ({ value: v, label: t(`sup.debt.${v}`) }))}
          value={filter.debt}
          onChange={(debt) => onChange({ ...filter, debt })}
          testId="sheet-debt"
        />
      </DataTable.FilterSheetSection>
    </DataTable.FilterSheet>
  );
}
