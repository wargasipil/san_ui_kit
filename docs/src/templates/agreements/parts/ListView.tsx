import { IconButton, Menu, Portal, useBreakpointValue } from '@chakra-ui/react';
import {
  AppShell,
  DataTable,
  type DataTableGroups,
  EmptyState,
  icons,
  notify,
  PageHeader,
  QuickFilter,
  useT,
} from '@wargasipil/san-ui-kit';
import { DownloadIcon } from 'lucide-react';
import { useMemo } from 'react';
import { type Agreement, buySuppliers, supplierOf } from '../buying';
import { type AgrColumn, columnsOf } from '../columns';
import { type AgrFilter, agrCounts, type AgrQuick, agrQuicks, filtered, inQuick, searchAgr } from '../filter';
import type { AgrPageKey } from '../messages';
import { FilterChips } from './FilterChips';
import { FilterMenu } from './FilterMenu';
import { PhoneFilters } from './PhoneFilters';
import type { AgrActions } from './RowMenu';

export interface ListViewProps {
  list: readonly Agreement[];
  actions: AgrActions;
  quick: AgrQuick;
  onQuick(q: AgrQuick): void;
  filter: AgrFilter;
  onFilter(f: AgrFilter): void;
  onAdd(): void;
}

const supplierOrder = buySuppliers.map((s) => s.code);

// ListView is the Price agreements page: the header with the solid New
// agreement, then one white card: search and Filter (supplier, unit) on the
// left, "..." (Export CSV) on the right, the filter chips, the quick status
// chips (In force first, the list opens on it) and the table with a heading
// per supplier ("Rimba Sehat Farma · 2 medicines"). A row opens its form.
export function ListView({ list, actions, quick, onQuick, filter, onFilter, onAdd }: ListViewProps) {
  const { t, lang } = useT<AgrPageKey>();
  const phone = useBreakpointValue({ base: true, md: false }, { ssr: false }) ?? false;
  const columns = useMemo(() => columnsOf({ t, lang, actions, phone }), [t, lang, actions, phone]);
  const narrowed = useMemo(() => filtered(list, filter), [list, filter]);
  const counts = agrCounts(narrowed);
  const shown = useMemo(() => narrowed.filter((a) => inQuick(a, quick)), [narrowed, quick]);
  const groups = useMemo<DataTableGroups<Agreement>>(
    () => ({
      of: (a) => a.supplier,
      order: supplierOrder,
      label: (code, rows) => t('agr.group', { name: supplierOf(code).name, n: rows.length }),
    }),
    [t],
  );
  const add = { value: 'add', label: t('agr.add'), icon: <icons.add />, onSelect: onAdd };
  const exportCsv = () => notify(t('agr.exported', { n: shown.length }), 'success');

  return (
    <AppShell.Page>
      <PageHeader.Root>
        <PageHeader.Title>{t('agr.title')}</PageHeader.Title>
        <PageHeader.Description>{t('agr.description')}</PageHeader.Description>
        <PageHeader.Actions>
          <AppShell.PageActions main={add} />
        </PageHeader.Actions>
      </PageHeader.Root>

      <DataTable.Root<Agreement, AgrColumn>
        rows={shown}
        columns={columns}
        rowKey={(a) => a.id}
        search={searchAgr}
        groups={groups}
        defaultSort={{ key: 'medicine' }}
        onRowClick={(a) => actions.edit(a)}
        label={t('agr.tableLabel')}
      >
        <DataTable.Toolbar>
          <DataTable.Search placeholder={t('agr.searchPlaceholder')} />
          <PhoneFilters filter={filter} onChange={onFilter} onExport={exportCsv} />
          <FilterMenu filter={filter} onChange={onFilter} />
          <DataTable.Actions hideBelow="md">
            <Menu.Root positioning={{ placement: 'bottom-end' }}>
              <Menu.Trigger asChild>
                <IconButton size="sm" variant="outline" aria-label={t('agr.more')} data-testid="list-more">
                  <icons.more />
                </IconButton>
              </Menu.Trigger>
              <Portal>
                <Menu.Positioner>
                  <Menu.Content>
                    <Menu.Item value="export" onSelect={exportCsv}>
                      <DownloadIcon />
                      {t('agr.export')}
                    </Menu.Item>
                  </Menu.Content>
                </Menu.Positioner>
              </Portal>
            </Menu.Root>
          </DataTable.Actions>
        </DataTable.Toolbar>
        <FilterChips filter={filter} onChange={onFilter} />
        <QuickFilter
          label={t('agr.quick')}
          value={quick}
          onValueChange={({ value }) => onQuick(value as AgrQuick)}
          items={agrQuicks.map((q) => ({
            value: q,
            label: t(`agr.quick.${q}`),
            count: counts[q],
            tone: q === 'ending' && counts[q] > 0 ? ('action' as const) : undefined,
          }))}
        />
        <DataTable.Table
          empty={
            <EmptyState.Root size="sm">
              <EmptyState.Title>{t('agr.empty')}</EmptyState.Title>
              <EmptyState.Description>{t('agr.emptyHint')}</EmptyState.Description>
            </EmptyState.Root>
          }
        />
        <DataTable.Pagination />
      </DataTable.Root>
    </AppShell.Page>
  );
}

