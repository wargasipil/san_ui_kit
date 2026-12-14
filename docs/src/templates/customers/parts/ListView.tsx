import { useBreakpointValue } from '@chakra-ui/react';
import { AppShell, DataTable, icons, notify, PageHeader, textMatch, useT } from '@wargasipil/san-ui-kit';
import { useMemo, useState } from 'react';
import { type CustColumn, columnsOf, type OptionalColumn } from '../columns';
import { applyFilter, type FilterName } from '../filter';
import type { CustomerRow } from '../ledger';
import type { CustKey } from '../messages';
import { ArchiveSelected } from './ArchiveSelected';
import { FilterButton } from './FilterButton';
import { FilterChips } from './FilterChips';
import { NoCustomers } from './NoCustomers';
import type { RowActions } from './RowMenu';
import { SheetFilters } from './SheetFilters';
import { TableMenu } from './TableMenu';

export interface ListViewProps {
  // shop is the shop's name, for the page's description.
  shop: string;
  // rows are the active customers.
  rows: readonly CustomerRow[];
  actions: RowActions;
  onAdd(): void;
  // onArchiveMany asks first and archives; true when it went through.
  onArchiveMany(ids: string[]): Promise<boolean>;
}

// ListView is the customers list (guidelines section 6, rule 1): the page
// header with the count and "Add customer", the toolbar (search by name,
// phone or BPJS number, Filter, "..."), the filter chips, then the open
// table, the latest purchase first. A row opens the customer. On phones:
// cards, the title in the top bar, Add as the round + button, and one filter
// button (SheetFilters) in place of Filter, "..." and the chips.
export function ListView({ shop, rows, actions, onAdd, onArchiveMany }: ListViewProps) {
  const { t, n, lang } = useT<CustKey>();
  const phone = useBreakpointValue({ base: true, md: false }, { ssr: false }) ?? false;
  const [on, setOn] = useState<FilterName[]>([]);
  const [hidden, setHidden] = useState<ReadonlySet<OptionalColumn>>(new Set());
  const columns = useMemo(() => columnsOf({ t, n, lang, actions, hidden, phone }), [t, n, lang, actions, hidden, phone]);
  const shown = useMemo(() => applyFilter(rows, on), [rows, on]);

  const exportCsv = () => notify(t('cust.exported', { n: shown.length }), 'success');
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
        <PageHeader.Title>{t('cust.title')}</PageHeader.Title>
        <PageHeader.Description>{t('cust.description', { shop, n: rows.length })}</PageHeader.Description>
        <PageHeader.Actions>
          <AppShell.PageActions main={{ value: 'add', label: t('cust.add'), icon: <icons.add />, onSelect: onAdd }} />
        </PageHeader.Actions>
      </PageHeader.Root>

      <DataTable.Root<CustomerRow, CustColumn>
        rows={shown}
        columns={columns}
        rowKey={(r) => r.c.id}
        defaultSort={{ key: 'last', desc: true }}
        // The BPJS number matches typed with or without its spaces.
        search={textMatch((r) => [r.c.name, r.c.phone, r.c.phone.replace(/\s/g, ''), r.c.bpjs])}
        selectable={!phone}
        onRowClick={(r) => actions.open(r.c)}
        label={t('cust.tableLabel')}
      >
        <DataTable.Toolbar>
          <DataTable.Search placeholder={t('cust.searchPlaceholder')} />
          <SheetFilters on={on} onChange={setOn} onExport={exportCsv} />
          <FilterButton on={on} onApply={setOn} />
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
        <FilterChips on={on} onChange={setOn} />
        <DataTable.Table empty={<NoCustomers onAdd={onAdd} />} />
        <DataTable.Pagination />
      </DataTable.Root>
    </AppShell.Page>
  );
}
