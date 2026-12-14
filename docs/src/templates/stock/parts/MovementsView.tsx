import { useBreakpointValue } from '@chakra-ui/react';
import { AppShell, compareYmd, DataTable, EmptyState, notify, PageHeader, useT } from '@wargasipil/san-ui-kit';
import { useMemo } from 'react';
import { medicineOf, type Movement, startWarehouses, today } from '../data';
import { dayMonth, number, warehouseName } from '../format';
import { linkGroup } from '../linkGroup';
import type { StkKey } from '../messages';
import { type MovColumn, movementColumns } from '../movementColumns';
import {
  dayKey,
  filterCount,
  kindGroups,
  type MovementFilter,
  noMovementFilter,
  type Period,
  searchMovement,
  shownMovements,
} from '../movementFilter';
import { type Chip, FilterChips } from './FilterChips';
import { type FilterGroup, FilterMenu } from './FilterMenu';
import { PeriodMenu } from './PeriodMenu';
import { PhoneFilters } from './PhoneFilters';
import { TableMenu } from './TableMenu';

export interface MovementsViewProps {
  movements: readonly Movement[];
  period: Period;
  onPeriod(p: Period): void;
  filter: MovementFilter;
  onFilter(f: MovementFilter): void;
}

// MovementsView is the Stock movements page: the title on the grey page,
// then one white card with the search, the period, Filter (type, warehouse)
// and "...", the chips of the filters on (a batch or a medicine a link
// opened it on included) and the open table, the newest first. On phones
// the cards come under a heading per day, and the period, Filter, "..." and
// the chips fold into one filter button (PhoneFilters).
export function MovementsView({ movements, period, onPeriod, filter, onFilter }: MovementsViewProps) {
  const { t, lang } = useT<StkKey>();
  const phone = useBreakpointValue({ base: true, md: false }, { ssr: false }) ?? false;
  const columns = useMemo(() => movementColumns({ t, lang, phone }), [t, lang, phone]);
  const shown = useMemo(() => shownMovements(movements, period, filter), [movements, period, filter]);
  const groups = useMemo(
    () =>
      phone
        ? {
            of: dayKey,
            label: (_: string, rows: readonly Movement[]) => {
              const d = rows[0].date;
              const vars = { date: dayMonth(d, lang), n: number(rows.length, lang) };
              return compareYmd(d, today) === 0 ? t('stk.mov.groupToday', vars) : t('stk.mov.group', vars);
            },
          }
        : undefined,
    [phone, t, lang],
  );
  const set = (part: Partial<MovementFilter>) => onFilter({ ...filter, ...part });
  const filterGroups: FilterGroup[] = [
    {
      name: t('stk.mov.filterKind'),
      value: filter.kind ?? '',
      options: kindGroups.map((k) => ({ value: k, label: t(`stk.kind.${k}`) })),
      onChange: (kind) => set({ kind: kind as MovementFilter['kind'] }),
    },
    {
      name: t('stk.filterWarehouse'),
      value: filter.warehouse ?? '',
      options: startWarehouses.map((w) => ({ value: w.id, label: w.name })),
      onChange: (warehouse) => set({ warehouse }),
    },
  ];
  const sheetGroups = [...filterGroups];
  if (filter.batch) {
    sheetGroups.push(linkGroup(t('stk.col.batch'), filter.batch, filter.batch, () => set({ batch: null })));
  }
  if (filter.sku) {
    sheetGroups.push(linkGroup(t('stk.col.medicine'), filter.sku, medicineOf(filter.sku).name, () => set({ sku: null })));
  }
  const exportRows = () => notify(t('stk.exported', { n: number(shown.length, lang) }), 'success');
  const chips: Chip[] = [];
  if (filter.kind) {
    const value = t(`stk.kind.${filter.kind}`);
    chips.push({ key: 'k', label: t('stk.chipKind', { value }), onRemove: () => set({ kind: null }) });
  }
  if (filter.warehouse) {
    const value = warehouseName(filter.warehouse);
    chips.push({ key: 'w', label: t('stk.chipWarehouse', { value }), onRemove: () => set({ warehouse: null }) });
  }
  if (filter.batch) {
    chips.push({ key: 'b', label: t('stk.chipBatch', { value: filter.batch }), onRemove: () => set({ batch: null }) });
  }
  if (filter.sku) {
    const value = medicineOf(filter.sku).name;
    chips.push({ key: 's', label: t('stk.chipMedicine', { value }), onRemove: () => set({ sku: null }) });
  }

  return (
    <AppShell.Page>
      <PageHeader.Root>
        <PageHeader.Title>{t('stk.mov.title')}</PageHeader.Title>
        <PageHeader.Description>{t('stk.mov.description')}</PageHeader.Description>
      </PageHeader.Root>
      <DataTable.Root<Movement, MovColumn>
        rows={shown}
        columns={columns}
        rowKey={(m) => m.id}
        search={searchMovement}
        defaultSort={{ key: 'time', desc: true }}
        groups={groups}
        label={t('stk.mov.label')}
        data-testid="movement-list"
      >
        <DataTable.Toolbar>
          <DataTable.Search placeholder={t('stk.mov.search')} />
          <PhoneFilters
            period={{ value: period, onChange: onPeriod }}
            groups={sheetGroups}
            count={filterCount(filter) + (period === 'today' ? 0 : 1)}
            onReset={() => {
              onPeriod('today');
              onFilter(noMovementFilter);
            }}
            onExport={exportRows}
          />
          <PeriodMenu period={period} onPeriod={onPeriod} />
          <FilterMenu on={filterCount({ ...filter, batch: null, sku: null })} groups={filterGroups} />
          <DataTable.Actions hideBelow="md">
            <TableMenu onExport={exportRows} />
          </DataTable.Actions>
        </DataTable.Toolbar>
        <FilterChips chips={chips} onClear={() => onFilter(noMovementFilter)} />
        <DataTable.Table
          empty={
            <EmptyState.Root size="sm">
              <EmptyState.Title>{t('stk.mov.empty')}</EmptyState.Title>
              <EmptyState.Description>{t('stk.mov.emptyHint')}</EmptyState.Description>
            </EmptyState.Root>
          }
        />
        <DataTable.Pagination />
      </DataTable.Root>
    </AppShell.Page>
  );
}
