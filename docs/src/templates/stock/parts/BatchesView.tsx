import { useBreakpointValue } from '@chakra-ui/react';
import { AppShell, DataTable, EmptyState, notify, PageHeader, QuickFilter, useT } from '@wargasipil/san-ui-kit';
import { useMemo, useState } from 'react';
import { batchColumns, type BatColumn } from '../batchColumns';
import {
  type BatchFilter,
  type BatchRow,
  batchKey,
  batchRows,
  inFilter,
  inQuick,
  type Quick,
  quickCounts,
  quicks,
  searchBatch,
} from '../batches';
import { medicineOf, type Stocks, startWarehouses } from '../data';
import { number, warehouseName } from '../format';
import { linkGroup } from '../linkGroup';
import type { StkKey } from '../messages';
import type { BatchActions } from './BatchActions';
import { type Chip, FilterChips } from './FilterChips';
import { type FilterGroup, FilterMenu } from './FilterMenu';
import { PhoneFilters } from './PhoneFilters';
import { TableMenu } from './TableMenu';

export interface BatchesViewProps {
  stocks: Stocks;
  actions: BatchActions;
  filter: BatchFilter;
  onFilter(f: BatchFilter): void;
}

// BatchesView is the Batches page: the title on the grey page, then one
// white card with the search, Filter (warehouse) and "...", the chips of what
// needs action (expired, within a month, within three months) with their
// counts, and the open table, the nearest expiry first. A row opens its
// movements. On phones the top bar shows the title, the toolbar is the
// search and one filter button (PhoneFilters) and the chips become one
// status button.
export function BatchesView({ stocks, actions, filter, onFilter }: BatchesViewProps) {
  const i18n = useT<StkKey>();
  const { t, lang } = i18n;
  const [quick, setQuick] = useState<Quick>('action');
  const phone = useBreakpointValue({ base: true, md: false }, { ssr: false }) ?? false;
  const columns = useMemo(() => batchColumns({ t, lang, actions, phone }), [t, lang, actions, phone]);
  const all = useMemo(() => batchRows(stocks).filter((r) => inFilter(r, filter)), [stocks, filter]);
  const counts = quickCounts(all);
  const shown = useMemo(() => all.filter((r) => inQuick(r, quick)), [all, quick]);
  const chips: Chip[] = [];
  if (filter.warehouse) {
    const value = warehouseName(filter.warehouse);
    chips.push({ key: 'w', label: t('stk.chipWarehouse', { value }), onRemove: () => onFilter({ ...filter, warehouse: null }) });
  }
  if (filter.sku) {
    const value = medicineOf(filter.sku).name;
    chips.push({ key: 's', label: t('stk.chipMedicine', { value }), onRemove: () => onFilter({ ...filter, sku: null }) });
  }
  const warehouse: FilterGroup = {
    name: t('stk.filterWarehouse'),
    value: filter.warehouse ?? '',
    options: startWarehouses.map((w) => ({ value: w.id, label: w.name })),
    onChange: (w) => onFilter({ ...filter, warehouse: w }),
  };
  const sheetGroups = [warehouse];
  if (filter.sku) {
    const drop = () => onFilter({ ...filter, sku: null });
    sheetGroups.push(linkGroup(t('stk.col.medicine'), filter.sku, medicineOf(filter.sku).name, drop));
  }
  const exportRows = () => notify(t('stk.exported', { n: number(shown.length, lang) }), 'success');

  return (
    <AppShell.Page>
      <PageHeader.Root>
        <PageHeader.Title>{t('stk.bat.title')}</PageHeader.Title>
        <PageHeader.Description>{t('stk.bat.description')}</PageHeader.Description>
      </PageHeader.Root>
      <DataTable.Root<BatchRow, BatColumn>
        rows={shown}
        columns={columns}
        rowKey={batchKey}
        search={searchBatch}
        defaultSort={{ key: 'expiry', desc: false }}
        onRowClick={actions.movements}
        label={t('stk.bat.label')}
        data-testid="batch-list"
      >
        <DataTable.Toolbar>
          <DataTable.Search placeholder={t('stk.bat.search')} />
          <PhoneFilters
            groups={sheetGroups}
            count={chips.length}
            onReset={() => onFilter({ warehouse: null, sku: null })}
            onExport={exportRows}
          />
          <FilterMenu on={chips.length} groups={[warehouse]} />
          <DataTable.Actions hideBelow="md">
            <TableMenu onExport={exportRows} />
          </DataTable.Actions>
        </DataTable.Toolbar>
        <FilterChips chips={chips} onClear={() => onFilter({ warehouse: null, sku: null })} />
        <QuickFilter
          label={t('stk.bat.quick')}
          value={quick}
          onValueChange={({ value }) => setQuick(value as Quick)}
          items={quicks.map((q) => ({
            value: q,
            label: t(`stk.bat.q.${q}`),
            count: counts[q],
            tone: q !== 'all' && counts[q] > 0 ? 'action' : 'plain',
          }))}
        />
        <DataTable.Table
          empty={
            <EmptyState.Root size="sm">
              <EmptyState.Title>{t('stk.bat.empty')}</EmptyState.Title>
              <EmptyState.Description>{t('stk.bat.emptyHint')}</EmptyState.Description>
            </EmptyState.Root>
          }
        />
        <DataTable.Pagination />
      </DataTable.Root>
    </AppShell.Page>
  );
}
