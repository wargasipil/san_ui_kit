import { HStack } from '@chakra-ui/react';
import { DataTable, icons, useT } from '@wargasipil/san-ui-kit';
import type { MfStatus } from '../data';
import type { MfKey } from '../messages';
import { SheetChip } from '../sheetChips';

export interface SheetFiltersProps {
  // statuses are the statuses shown now; empty shows every manufacturer.
  statuses: readonly MfStatus[];
  onChange(statuses: MfStatus[]): void;
  onExport(): void;
}

const all: MfStatus[] = ['active', 'archived'];

// SheetFilters is the list's phone filter button next to the search box
// (guidelines section 6): its sheet holds the desktop Filter panel's status
// choices, applied as they are tapped, then Sort and Export CSV. Reset shows
// every manufacturer, as the desktop panel's Reset does.
export function SheetFilters({ statuses, onChange, onExport }: SheetFiltersProps) {
  const { t } = useT<MfKey>();
  // No filter shows every status, so every chip is on then.
  const shown = statuses.length === 0 ? all : statuses;
  const toggle = (s: MfStatus, on: boolean) => {
    const next = all.filter((x) => (x === s ? on : shown.includes(x)));
    // Both statuses (or none) are the same as no filter.
    onChange(next.length === all.length ? [] : next);
  };
  return (
    <DataTable.FilterSheet
      count={statuses.length > 0 ? 1 : 0}
      onReset={() => onChange([])}
      actions={[{ value: 'export', label: t('mf.exportCsv'), icon: <icons.download aria-hidden />, onSelect: onExport }]}
    >
      <DataTable.FilterSheetSection title={t('mf.filterStatus')}>
        <HStack gap="2" wrap="wrap">
          {all.map((s) => (
            <SheetChip key={s} on={shown.includes(s)} onChange={(on) => toggle(s, on)} data-testid={`sheet-status-${s}`}>
              {t(`mf.status.${s}`)}
            </SheetChip>
          ))}
        </HStack>
      </DataTable.FilterSheetSection>
    </DataTable.FilterSheet>
  );
}
