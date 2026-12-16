import { HStack } from '@chakra-ui/react';
import { DataTable, icons, useT } from '@wargasipil/san-ui-kit';
import { type FilterName, filterNames } from '../filter';
import type { CustKey } from '../messages';
import { SheetChip } from '../sheetChips';

export interface SheetFiltersProps {
  on: readonly FilterName[];
  onChange(on: FilterName[]): void;
  onExport(): void;
}

// SheetFilters is the list's phone filter button next to the search box
// (guidelines section 6): its sheet holds the same filters as the desktop
// Filter panel, applied as they are tapped, then Sort and Export CSV.
export function SheetFilters({ on, onChange, onExport }: SheetFiltersProps) {
  const { t } = useT<CustKey>();
  const toggle = (f: FilterName, yes: boolean) =>
    onChange(filterNames.filter((x) => (x === f ? yes : on.includes(x))));
  return (
    <DataTable.FilterSheet
      count={on.length}
      onReset={() => onChange([])}
      actions={[{ value: 'export', label: t('cust.exportCsv'), icon: <icons.download aria-hidden />, onSelect: onExport }]}
    >
      <DataTable.FilterSheetSection title={t('cust.filterShow')}>
        <HStack gap="2" wrap="wrap">
          {filterNames.map((f) => (
            <SheetChip key={f} on={on.includes(f)} onChange={(yes) => toggle(f, yes)} data-testid={`sheet-filter-${f}`}>
              {t(`cust.filter.${f}`)}
            </SheetChip>
          ))}
        </HStack>
      </DataTable.FilterSheetSection>
    </DataTable.FilterSheet>
  );
}
