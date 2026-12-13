import { DataTable, DetailPage, EmptyState, notify, SearchInput, textMatch, useT } from '@wargasipil/san-ui-kit';
import { PillIcon } from 'lucide-react';
import { useMemo, useState } from 'react';
import { type Manufacturer, medicinesOf } from '../data';
import { medicineColumns } from '../medicineColumns';
import type { MfKey } from '../messages';

// MedicinesPanel is the Medicines tab (guidelines section 5, "Detail
// pages", rule 7): the medicines this manufacturer makes, a DataTable that
// sorts on every column (the server's order until a heading is clicked),
// with its search box beside the tab's title. A row
// opens the product's page in an app (the Product detail example).
export function MedicinesPanel({ m }: { m: Manufacturer }) {
  const { t } = useT<MfKey>();
  const [query, setQuery] = useState('');
  const rows = useMemo(() => medicinesOf(m), [m]);
  const columns = useMemo(() => medicineColumns({ t }), [t]);

  return (
    <DetailPage.Panel
      value="medicines"
      actions={
        rows.length > 0 && (
          <SearchInput
            size="sm"
            w={{ base: 'full', md: '60' }}
            value={query}
            onValueChange={({ value }) => setQuery(value)}
            placeholder={t('mf.med.search')}
            aria-label={t('mf.med.search')}
          />
        )
      }
    >
      <DataTable.Root
        rows={rows}
        columns={columns}
        rowKey={(x) => x.sku}
        search={textMatch((x) => [x.name, x.sku])}
        query={query}
        onQueryChange={({ query: q }) => setQuery(q)}
        onRowClick={(x) => notify(t('mf.med.open', { name: x.name }), 'info', t('mf.med.openHint'))}
        label={t('mf.med.label', { name: m.name })}
        size="sm"
      >
        <DataTable.Table
          empty={
            <EmptyState.Root size="sm">
              <EmptyState.Indicator>
                <PillIcon />
              </EmptyState.Indicator>
              <EmptyState.Title>{t('mf.med.empty')}</EmptyState.Title>
              <EmptyState.Description>{t('mf.med.emptyHint')}</EmptyState.Description>
            </EmptyState.Root>
          }
        />
        <DataTable.Pagination />
      </DataTable.Root>
    </DetailPage.Panel>
  );
}
