import { DataTable, DetailPage, EmptyState, SearchInput, textMatch, useT } from '@wargasipil/san-ui-kit';
import { PillIcon } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { Supplier } from '../data';
import { type BoughtMedicine, medicinesOf } from '../medicines';
import type { SupKey } from '../messages';
import { type PriceColumn, priceColumns } from '../orderColumns';
import type { SupplierStore } from '../useSuppliers';

// PricesPanel is the Medicines & prices tab (Detail pages rule 7): the
// medicines the shop buys from this supplier with the last price paid and
// when, in a DataTable with its search box beside the tab's title.
export function PricesPanel({ s, store }: { s: Supplier; store: SupplierStore }) {
  const { t, lang } = useT<SupKey>();
  const [query, setQuery] = useState('');
  const rows = useMemo(() => medicinesOf(s.code, store.orders), [s.code, store.orders]);
  const columns = useMemo(() => priceColumns({ t, lang }), [t, lang]);

  return (
    <DetailPage.Panel
      value="prices"
      actions={
        rows.length > 0 && (
          <SearchInput
            size="sm"
            w={{ base: 'full', md: '60' }}
            value={query}
            onValueChange={({ value }) => setQuery(value)}
            placeholder={t('sup.med.search')}
            aria-label={t('sup.med.search')}
          />
        )
      }
    >
      <DataTable.Root<BoughtMedicine, PriceColumn>
        rows={rows}
        columns={columns}
        rowKey={(m) => m.sku}
        search={textMatch((m) => [m.name, m.sku])}
        query={query}
        onQueryChange={({ query: q }) => setQuery(q)}
        label={t('sup.med.label', { name: s.name })}
        size="sm"
      >
        <DataTable.Table
          empty={
            <EmptyState.Root size="sm">
              <EmptyState.Indicator>
                <PillIcon />
              </EmptyState.Indicator>
              <EmptyState.Title>{t('sup.med.empty')}</EmptyState.Title>
              <EmptyState.Description>{t('sup.med.emptyHint')}</EmptyState.Description>
            </EmptyState.Root>
          }
        />
        <DataTable.Pagination />
      </DataTable.Root>
    </DetailPage.Panel>
  );
}
