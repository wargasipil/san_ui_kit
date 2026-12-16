import { useBreakpointValue } from '@chakra-ui/react';
import { AppShell, DataTable, icons, notify, PageHeader, textMatch, useT } from '@wargasipil/san-ui-kit';
import { useMemo, useState } from 'react';
import { columnsOf, type OptionalColumn, type SupColumn } from '../columns';
import { applyFilter, startFilter, type SupFilter, type SupplierRow } from '../filter';
import type { ListTotals } from '../ledger';
import type { SupKey } from '../messages';
import { ArchiveSelected } from './ArchiveSelected';
import { FilterButton } from './FilterButton';
import { FilterChips } from './FilterChips';
import { ListTiles } from './ListTiles';
import { NoSuppliers } from './NoSuppliers';
import { PhoneFilters } from './PhoneFilters';
import type { RowActions } from './RowMenu';
import { TableMenu } from './TableMenu';

export interface ListViewProps {
  // shop is the shop's name, for the page's description.
  shop: string;
  rows: readonly SupplierRow[];
  totals: ListTotals;
  actions: RowActions;
  onAdd(): void;
  // onArchiveMany asks first and archives; true when it went through.
  onArchiveMany(codes: string[]): Promise<boolean>;
}

// ListView is the suppliers list (guidelines section 6, rule 1): the page
// header with its count and "Add supplier", the three tiles (owed, past due,
// open POs), the toolbar (search, Filter, "..."), the filter chips, then the
// open table. A row opens the supplier; Pay shows on the rows the shop owes.
// On phones: the title in the top bar, Add as the round + button, the
// search with one filter button (PhoneFilters), then cards.
export function ListView({ shop, rows, totals, actions, onAdd, onArchiveMany }: ListViewProps) {
  const { t, n } = useT<SupKey>();
  const phone = useBreakpointValue({ base: true, md: false }, { ssr: false }) ?? false;
  const [filter, setFilter] = useState<SupFilter>(startFilter);
  const [hidden, setHidden] = useState<ReadonlySet<OptionalColumn>>(new Set());
  const columns = useMemo(() => columnsOf({ t, n, actions, hidden, phone }), [t, n, actions, hidden, phone]);
  const shown = useMemo(() => applyFilter(rows, filter), [rows, filter]);
  const active = rows.filter((r) => r.s.status === 'active').length;
  const exportRows = () => notify(t('sup.exported', { n: shown.length }), 'success');

  const toggleColumn = (c: OptionalColumn) =>
    setHidden((h) => {
      const next = new Set(h);
      if (next.has(c)) next.delete(c);
      else next.add(c);
      return next;
    });

  return (
    <AppShell.Page>
      <PageHeader.Root>
        <PageHeader.Title>{t('sup.title')}</PageHeader.Title>
        <PageHeader.Description>{t('sup.description', { shop, n: active })}</PageHeader.Description>
        <PageHeader.Actions>
          <AppShell.PageActions main={{ value: 'add', label: t('sup.add'), icon: <icons.add />, onSelect: onAdd }} />
        </PageHeader.Actions>
      </PageHeader.Root>

      <ListTiles totals={totals} />

      <DataTable.Root<SupplierRow, SupColumn>
        rows={shown}
        columns={columns}
        rowKey={(r) => r.s.code}
        defaultSort={{ key: 'name' }}
        search={textMatch((r) => [r.s.code, r.s.name])}
        selectable={!phone}
        onRowClick={(r) => actions.open(r.s)}
        label={t('sup.tableLabel')}
      >
        <DataTable.Toolbar>
          <DataTable.Search placeholder={t('sup.searchPlaceholder')} />
          <PhoneFilters filter={filter} onChange={setFilter} onExport={exportRows} />
          <FilterButton filter={filter} onApply={setFilter} />
          <DataTable.Actions hideBelow="md">
            <DataTable.SelectionInfo />
            <ArchiveSelected onArchive={onArchiveMany} />
            <TableMenu hidden={hidden} onToggleColumn={toggleColumn} onExport={exportRows} />
          </DataTable.Actions>
        </DataTable.Toolbar>
        <FilterChips filter={filter} onChange={setFilter} />
        <DataTable.Table empty={<NoSuppliers onAdd={onAdd} />} />
        <DataTable.Pagination />
      </DataTable.Root>
    </AppShell.Page>
  );
}
