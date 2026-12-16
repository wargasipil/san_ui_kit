import { useBreakpointValue } from '@chakra-ui/react';
import { AppShell, DataTable, icons, notify, PageHeader, textMatch, useT } from '@wargasipil/san-ui-kit';
import { useMemo, useState } from 'react';
import { columnsOf, type OptionalColumn, type UserColumn } from '../columns';
import type { User } from '../data';
import { applyFilter, noFilter, type UserFilter } from '../filter';
import type { UserKey } from '../messages';
import { FilterButton } from './FilterButton';
import { FilterChips } from './FilterChips';
import { NoUsers } from './NoUsers';
import type { RowActions } from './RowMenu';
import { SheetFilters } from './SheetFilters';
import { TableMenu } from './TableMenu';

export interface ListViewProps {
  // list is every account, active and inactive.
  list: readonly User[];
  actions: RowActions;
  onAdd(): void;
}

// ListView is the users list (guidelines section 6, rule 1): the page header
// with the count and "Add user", the toolbar (search by name or email,
// Filter, "..."), the filter chips, then the open table, the latest sign-in
// first. A row opens the user. On phones: cards, the title in the top bar,
// Add as the round + button, and one filter button (SheetFilters) in place
// of Filter, "..." and the chips.
export function ListView({ list, actions, onAdd }: ListViewProps) {
  const { t } = useT<UserKey>();
  const phone = useBreakpointValue({ base: true, md: false }, { ssr: false }) ?? false;
  const [filter, setFilter] = useState<UserFilter>(noFilter);
  const [hidden, setHidden] = useState<ReadonlySet<OptionalColumn>>(new Set());
  const columns = useMemo(() => columnsOf({ t, actions, hidden, phone }), [t, actions, hidden, phone]);
  const shown = useMemo(() => applyFilter(list, filter), [list, filter]);

  const exportCsv = () => notify(t('user.exported', { n: shown.length }), 'success');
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
        <PageHeader.Title>{t('user.title')}</PageHeader.Title>
        <PageHeader.Description>{t('user.description', { n: list.length })}</PageHeader.Description>
        <PageHeader.Actions>
          <AppShell.PageActions main={{ value: 'add', label: t('user.add'), icon: <icons.add />, onSelect: onAdd }} />
        </PageHeader.Actions>
      </PageHeader.Root>

      <DataTable.Root<User, UserColumn>
        rows={shown}
        columns={columns}
        rowKey={(u) => u.id}
        defaultSort={{ key: 'last', desc: true }}
        search={textMatch((u) => [u.name, u.email])}
        onRowClick={(u) => actions.open(u)}
        label={t('user.tableLabel')}
      >
        <DataTable.Toolbar>
          <DataTable.Search placeholder={t('user.searchPlaceholder')} />
          <SheetFilters filter={filter} onChange={setFilter} onExport={exportCsv} />
          <FilterButton filter={filter} onApply={setFilter} />
          <DataTable.Actions>
            <TableMenu
              hidden={hidden}
              onToggleColumn={toggleColumn}
              onExport={exportCsv}
            />
          </DataTable.Actions>
        </DataTable.Toolbar>
        <FilterChips filter={filter} onChange={setFilter} />
        <DataTable.Table empty={<NoUsers onAdd={onAdd} />} />
        <DataTable.Pagination />
      </DataTable.Root>
    </AppShell.Page>
  );
}
