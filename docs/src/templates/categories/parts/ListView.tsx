import { useBreakpointValue } from '@chakra-ui/react';
import { AppShell, DataTable, icons, notify, PageHeader, textMatch, useT } from '@wargasipil/san-ui-kit';
import { useMemo, useState } from 'react';
import { type CatColumn, columnsOf, groupKeys, type OptionalColumn } from '../columns';
import type { CatKey } from '../messages';
import type { CategoryRow } from '../tree';
import { NoCategories } from './NoCategories';
import type { RowActions } from './RowMenu';
import { TableMenu } from './TableMenu';

export interface ListViewProps {
  // rows are the active categories, groups and sub-categories together.
  rows: readonly CategoryRow[];
  actions: RowActions;
  // expanded are the open groups; the page keeps them, so they stay open
  // after a visit to a category's page.
  expanded: readonly string[];
  onExpandedChange(expanded: string[]): void;
  onAdd(): void;
}

// ListView is the categories list (guidelines section 6, rule 1, and the
// tree guideline): the page header with "Add category", the toolbar (search,
// "..."), then the open table as a tree: sub-categories under their group,
// a chevron folds a group, sorting works among siblings, a search shows each
// match under its group. A row opens the category. On phones: tree cards,
// the title in the top bar, Add as the round + button, and the filter
// button (Sort, Export CSV) in place of "...".
export function ListView({ rows, actions, expanded, onExpandedChange, onAdd }: ListViewProps) {
  const { t, n } = useT<CatKey>();
  const phone = useBreakpointValue({ base: true, md: false }, { ssr: false }) ?? false;
  const [hidden, setHidden] = useState<ReadonlySet<OptionalColumn>>(new Set());
  const [query, setQuery] = useState('');
  // While searching the tree shows every group open, so their folders open too.
  const open = useMemo(() => new Set(query.trim() ? groupKeys(rows) : expanded), [query, rows, expanded]);
  const columns = useMemo(() => columnsOf({ t, n, actions, hidden, open, phone }), [t, n, actions, hidden, open, phone]);

  const exportCsv = () => notify(t('cat.exported', { n: rows.length }), 'success');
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
        <PageHeader.Title>{t('cat.title')}</PageHeader.Title>
        <PageHeader.Description>{t('cat.description')}</PageHeader.Description>
        <PageHeader.Actions>
          <AppShell.PageActions main={{ value: 'add', label: t('cat.add'), icon: <icons.add />, onSelect: onAdd }} />
        </PageHeader.Actions>
      </PageHeader.Root>

      <DataTable.Root<CategoryRow, CatColumn>
        rows={rows}
        columns={columns}
        rowKey={(r) => r.c.id}
        tree={{ parentOf: (r) => r.c.parent, expanded, onExpandedChange }}
        search={textMatch((r) => [r.c.name, r.c.note])}
        query={query}
        onQueryChange={({ query: q }) => setQuery(q)}
        onRowClick={(r) => actions.open(r.c)}
        label={t('cat.tableLabel')}
      >
        <DataTable.Toolbar>
          <DataTable.Search placeholder={t('cat.searchPlaceholder')} />
          {/* Phones: one button for Sort and the export, as the "..." hides there. */}
          <DataTable.FilterSheet
            actions={[{ value: 'export', label: t('cat.exportCsv'), icon: <icons.download aria-hidden />, onSelect: exportCsv }]}
          />
          <DataTable.Actions>
            <TableMenu
              hidden={hidden}
              onToggleColumn={toggleColumn}
              onExport={exportCsv}
            />
          </DataTable.Actions>
        </DataTable.Toolbar>
        <DataTable.Table empty={<NoCategories onAdd={onAdd} />} />
        <DataTable.Pagination />
      </DataTable.Root>
    </AppShell.Page>
  );
}
