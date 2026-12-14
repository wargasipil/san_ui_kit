import { useBreakpointValue } from '@chakra-ui/react';
import { AppShell, DataTable, icons, notify, PageHeader, textMatch, useT } from '@wargasipil/san-ui-kit';
import { useMemo, useState } from 'react';
import { columnsOf, type MfColumn, type OptionalColumn } from '../columns';
import type { Manufacturer, MfStatus } from '../data';
import type { MfKey } from '../messages';
import { ArchiveSelected } from './ArchiveSelected';
import { FilterButton } from './FilterButton';
import { FilterChips } from './FilterChips';
import { NoManufacturers } from './NoManufacturers';
import type { RowActions } from './RowMenu';
import { SheetFilters } from './SheetFilters';
import { TableMenu } from './TableMenu';

export interface ListViewProps {
  list: readonly Manufacturer[];
  actions: RowActions;
  onAdd(): void;
  // onArchiveMany asks first and archives; true when it went through.
  onArchiveMany(codes: string[]): Promise<boolean>;
}

// ListView is the manufacturers list (guidelines section 6, rule 1): the
// page header with its count and "Add manufacturer", the toolbar (search,
// Filter, "..."), the filter chips, then the open table. A row opens the
// manufacturer; its "..." holds the other actions. On phones: cards, the
// title in the top bar, Add as the round + button, and one filter button
// (SheetFilters) in place of Filter, "..." and the chips.
export function ListView({ list, actions, onAdd, onArchiveMany }: ListViewProps) {
  const { t, lang } = useT<MfKey>();
  const phone = useBreakpointValue({ base: true, md: false }, { ssr: false }) ?? false;
  const [statuses, setStatuses] = useState<MfStatus[]>(['active']);
  const [hidden, setHidden] = useState<ReadonlySet<OptionalColumn>>(new Set());
  const columns = useMemo(() => columnsOf({ t, lang, actions, hidden, phone }), [t, lang, actions, hidden, phone]);
  const rows = useMemo(
    () => (statuses.length === 0 ? list : list.filter((m) => statuses.includes(m.status))),
    [list, statuses],
  );
  const active = list.filter((m) => m.status === 'active').length;

  const exportCsv = () => notify(t('mf.exported', { n: rows.length }), 'success');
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
        <PageHeader.Title>{t('mf.title')}</PageHeader.Title>
        <PageHeader.Description>{t('mf.description', { n: active })}</PageHeader.Description>
        <PageHeader.Actions>
          <AppShell.PageActions main={{ value: 'add', label: t('mf.add'), icon: <icons.add />, onSelect: onAdd }} />
        </PageHeader.Actions>
      </PageHeader.Root>

      <DataTable.Root<Manufacturer, MfColumn>
        rows={rows}
        columns={columns}
        rowKey={(m) => m.code}
        defaultSort={{ key: 'name' }}
        search={textMatch((m) => [m.code, m.name])}
        selectable={!phone}
        onRowClick={actions.open}
        label={t('mf.tableLabel')}
      >
        <DataTable.Toolbar>
          <DataTable.Search placeholder={t('mf.searchPlaceholder')} />
          <SheetFilters statuses={statuses} onChange={setStatuses} onExport={exportCsv} />
          <FilterButton statuses={statuses} onApply={setStatuses} />
          <DataTable.Actions>
            <DataTable.SelectionInfo />
            <ArchiveSelected onArchive={onArchiveMany} />
            <TableMenu
              hidden={hidden}
              onToggleColumn={toggleColumn}
              onExport={exportCsv}
            />
          </DataTable.Actions>
        </DataTable.Toolbar>
        <FilterChips statuses={statuses} onChange={setStatuses} />
        <DataTable.Table empty={<NoManufacturers onAdd={onAdd} />} />
        <DataTable.Pagination />
      </DataTable.Root>
    </AppShell.Page>
  );
}
