import { Button, useBreakpointValue } from '@chakra-ui/react';
import { AppShell, DataTable, icons, notify, PageHeader, textMatch, useT } from '@wargasipil/san-ui-kit';
import { useMemo, useState } from 'react';
import { columnsOf, type OptionalColumn, type ProdColumn } from '../columns';
import { type Product, today } from '../data';
import { applyFilter, type ProdFilter, searchFields } from '../filter';
import type { ProdKey } from '../messages';
import { FilterButton } from './FilterButton';
import { FilterChips } from './FilterChips';
import { NoProducts } from './NoProducts';
import type { RowActions } from './RowMenu';
import { TableMenu } from './TableMenu';

export interface ListViewProps {
  // shop is the shop's name, for the page's description.
  shop: string;
  // rows are the active medicines.
  rows: readonly Product[];
  actions: RowActions;
  // The search and the filter live in the page, so they stay after a visit
  // to the form (and a save can show the saved medicine).
  query: string;
  onQueryChange(query: string): void;
  filter: ProdFilter;
  onFilterChange(filter: ProdFilter): void;
  onAdd(): void;
  onImport(): void;
}

// ListView is the medicines list (guidelines section 6, rule 1): the page
// header with its count, Import (outline) and "Add medicine" (solid), the
// toolbar (search by name, SKU or barcode, Filter, "..."), the filter
// chips, then the open table with row selection. A row opens the medicine's
// page. On phones: cards, Add in the top bar and Import in its "...".
export function ListView(props: ListViewProps) {
  const { shop, rows, actions, query, onQueryChange, filter, onFilterChange, onAdd, onImport } = props;
  const { t, n, lang } = useT<ProdKey>();
  const phone = useBreakpointValue({ base: true, md: false }, { ssr: false }) ?? false;
  const [hidden, setHidden] = useState<ReadonlySet<OptionalColumn>>(new Set());
  const columns = useMemo(() => columnsOf({ t, lang, actions, hidden, phone }), [t, lang, actions, hidden, phone]);
  const shown = useMemo(() => applyFilter(rows, filter, today), [rows, filter]);
  const add = { value: 'add', label: t('prod.add'), icon: <icons.add />, onSelect: onAdd };
  const importAction = { value: 'import', label: t('prod.import'), icon: <icons.upload />, onSelect: onImport };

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
        <PageHeader.Title>{t('prod.title')}</PageHeader.Title>
        <PageHeader.Description>{n('prod.description', rows.length, { shop })}</PageHeader.Description>
        <PageHeader.Actions>
          {phone ? (
            <AppShell.PageActions main={add} more={[importAction]} phoneOnly />
          ) : (
            <>
              <Button size="sm" variant="outline" onClick={onImport} data-testid="import">
                <icons.upload />
                {t('prod.import')}
              </Button>
              <AppShell.PageActions main={add} />
            </>
          )}
        </PageHeader.Actions>
      </PageHeader.Root>

      <DataTable.Root<Product, ProdColumn>
        rows={shown}
        columns={columns}
        rowKey={(p) => p.sku}
        search={textMatch(searchFields)}
        query={query}
        onQueryChange={({ query: q }) => onQueryChange(q)}
        selectable={!phone}
        onRowClick={(p) => actions.open(p)}
        label={t('prod.tableLabel')}
      >
        <DataTable.Toolbar>
          <DataTable.Search placeholder={t('prod.searchPlaceholder')} />
          <FilterButton filter={filter} onApply={onFilterChange} />
          <DataTable.Actions>
            <DataTable.SelectionInfo />
            <TableMenu
              hidden={hidden}
              onToggleColumn={toggleColumn}
              onExport={() => notify(t('prod.exported', { n: shown.length }), 'success')}
            />
          </DataTable.Actions>
        </DataTable.Toolbar>
        <FilterChips filter={filter} onChange={onFilterChange} />
        <DataTable.Table empty={<NoProducts onAdd={onAdd} />} />
        <DataTable.Pagination />
      </DataTable.Root>
    </AppShell.Page>
  );
}
