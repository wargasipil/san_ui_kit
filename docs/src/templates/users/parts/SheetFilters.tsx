import { HStack } from '@chakra-ui/react';
import { DataTable, icons, useT } from '@wargasipil/san-ui-kit';
import { roles } from '../data';
import { filterBranches, filterCount, noFilter, statusFilters, type UserFilter } from '../filter';
import type { UserKey } from '../messages';
import { SheetChip, SheetChoices } from '../sheetChips';

export interface SheetFiltersProps {
  filter: UserFilter;
  onChange(filter: UserFilter): void;
  onExport(): void;
}

// pick turns one choice of a many-choice part on or off, keeping the
// options' order (as the desktop panel's checkboxes do).
const pick = <V extends string>(options: readonly V[], chosen: readonly V[], v: V, on: boolean) =>
  options.filter((o) => (o === v ? on : chosen.includes(o)));

// SheetFilters is the list's phone filter button next to the search box
// (guidelines section 6): its sheet holds the desktop Filter panel's role,
// branch and status, applied as they are tapped, then Sort and Export CSV.
export function SheetFilters({ filter, onChange, onExport }: SheetFiltersProps) {
  const { t } = useT<UserKey>();
  const set = (patch: Partial<UserFilter>) => onChange({ ...filter, ...patch });
  return (
    <DataTable.FilterSheet
      count={filterCount(filter)}
      onReset={() => onChange(noFilter)}
      actions={[{ value: 'export', label: t('user.exportCsv'), icon: <icons.download aria-hidden />, onSelect: onExport }]}
    >
      <DataTable.FilterSheetSection title={t('user.filterRole')}>
        <HStack gap="2" wrap="wrap">
          {roles.map((r) => (
            <SheetChip
              key={r}
              on={filter.roles.includes(r)}
              onChange={(on) => set({ roles: pick(roles, filter.roles, r, on) })}
              data-testid={`sheet-role-${r}`}
            >
              {t(`user.role.${r}`)}
            </SheetChip>
          ))}
        </HStack>
      </DataTable.FilterSheetSection>
      <DataTable.FilterSheetSection title={t('user.filterBranch')}>
        <HStack gap="2" wrap="wrap">
          {filterBranches.map((b) => (
            <SheetChip
              key={b}
              on={filter.branches.includes(b)}
              onChange={(on) => set({ branches: pick(filterBranches, filter.branches, b, on) })}
              data-testid={`sheet-branch-${b}`}
            >
              {t(`user.branch.${b}`)}
            </SheetChip>
          ))}
        </HStack>
      </DataTable.FilterSheetSection>
      <DataTable.FilterSheetSection title={t('user.filterStatus')}>
        <SheetChoices
          options={statusFilters.map((s) => ({ value: s, label: t(`user.status.${s}`) }))}
          value={filter.status}
          onChange={(status) => set({ status })}
          testId="sheet-status"
        />
      </DataTable.FilterSheetSection>
    </DataTable.FilterSheet>
  );
}
