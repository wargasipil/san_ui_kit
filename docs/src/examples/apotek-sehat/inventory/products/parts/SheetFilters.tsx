import { NativeSelect } from '@chakra-ui/react';
import { DataTable, icons, useT } from '@wargasipil/san-ui-kit';
import { groups, subCategories } from '../choices';
import { filterCount, noFilter, type ProdFilter, stockFilters } from '../filter';
import type { ProdKey } from '../messages';
import { SheetChip, SheetChoices } from '../sheetChips';

export interface SheetFiltersProps {
  filter: ProdFilter;
  onChange(filter: ProdFilter): void;
  onExport(): void;
}

// SheetFilters is the list's phone filter button next to the search box
// (guidelines section 6): its sheet holds the desktop Filter panel's
// category, stock and expiry, applied as they are picked, then Sort and
// Export CSV.
export function SheetFilters({ filter, onChange, onExport }: SheetFiltersProps) {
  const { t } = useT<ProdKey>();
  const set = (patch: Partial<ProdFilter>) => onChange({ ...filter, ...patch });
  return (
    <DataTable.FilterSheet
      count={filterCount(filter)}
      onReset={() => onChange(noFilter)}
      actions={[{ value: 'export', label: t('prod.exportCsv'), icon: <icons.download aria-hidden />, onSelect: onExport }]}
    >
      <DataTable.FilterSheetSection title={t('prod.filterCategory')}>
        <NativeSelect.Root size="lg">
          <NativeSelect.Field
            aria-label={t('prod.filterCategory')}
            value={filter.category}
            onChange={(e) => set({ category: e.target.value })}
            data-testid="sheet-category"
          >
            <option value="">{t('prod.allCategories')}</option>
            {groups.map((g) => (
              <optgroup key={g.id} label={g.name}>
                <option value={g.id}>{g.name}</option>
                {subCategories
                  .filter((s) => s.parent === g.id)
                  .map((s) => (
                    <option key={s.id} value={s.id}>
                      {`${g.name} › ${s.name}`}
                    </option>
                  ))}
              </optgroup>
            ))}
          </NativeSelect.Field>
          <NativeSelect.Indicator />
        </NativeSelect.Root>
      </DataTable.FilterSheetSection>
      <DataTable.FilterSheetSection title={t('prod.filterStock')}>
        <SheetChoices
          options={stockFilters.map((v) => ({ value: v, label: t(`prod.stock.${v}`) }))}
          value={filter.stock}
          onChange={(stock) => set({ stock })}
          testId="sheet-stock"
        />
      </DataTable.FilterSheetSection>
      <DataTable.FilterSheetSection title={t('prod.filterExpiry')}>
        <SheetChip alignSelf="flex-start" on={filter.soon} onChange={(soon) => set({ soon })} data-testid="sheet-soon">
          {t('prod.soon')}
        </SheetChip>
      </DataTable.FilterSheetSection>
    </DataTable.FilterSheet>
  );
}
