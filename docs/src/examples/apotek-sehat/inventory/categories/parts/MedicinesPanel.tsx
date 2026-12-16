import { DataTable, DetailPage, EmptyState, SearchInput, textMatch, useT } from '@wargasipil/san-ui-kit';
import { PillIcon } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { Category, Medicine } from '../data';
import { type MedColumn, medicineColumns } from '../medicineColumns';
import type { CatKey } from '../messages';

export interface MedicinesPanelProps {
  c: Category;
  // medicines are the category's, its sub-categories' included.
  medicines: readonly Medicine[];
  // subs are a group's sub-categories (empty on a sub-category).
  subs: readonly Category[];
}

// MedicinesPanel is the Medicines tab (Detail pages rule 7): the category's
// medicines in a DataTable with its search box beside the tab's title; a
// medicine's name opens its product page. Low and out-of-stock medicines
// carry their badge.
export function MedicinesPanel({ c, medicines, subs }: MedicinesPanelProps) {
  const { t, lang } = useT<CatKey>();
  const [query, setQuery] = useState('');
  const columns = useMemo(() => medicineColumns({ t, lang, subs }), [t, lang, subs]);

  return (
    <DetailPage.Panel
      value="medicines"
      actions={
        medicines.length > 0 && (
          <SearchInput
            size="sm"
            w={{ base: 'full', md: '60' }}
            value={query}
            onValueChange={({ value }) => setQuery(value)}
            placeholder={t('cat.med.search')}
            aria-label={t('cat.med.search')}
          />
        )
      }
    >
      <DataTable.Root<Medicine, MedColumn>
        rows={medicines}
        columns={columns}
        rowKey={(m) => m.sku}
        defaultSort={{ key: 'name' }}
        search={textMatch((m) => [m.name, m.sku])}
        query={query}
        onQueryChange={({ query: q }) => setQuery(q)}
        label={t('cat.med.label', { name: c.name })}
        size="sm"
      >
        <DataTable.Table
          empty={
            <EmptyState.Root size="sm">
              <EmptyState.Indicator>
                <PillIcon />
              </EmptyState.Indicator>
              <EmptyState.Title>{t('cat.med.empty')}</EmptyState.Title>
              <EmptyState.Description>{t('cat.med.emptyHint')}</EmptyState.Description>
            </EmptyState.Root>
          }
        />
        <DataTable.Pagination />
      </DataTable.Root>
    </DetailPage.Panel>
  );
}
