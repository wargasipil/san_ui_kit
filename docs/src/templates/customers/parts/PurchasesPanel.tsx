import { DataTable, DetailPage, EmptyState, SearchInput, textMatch, useT } from '@wargasipil/san-ui-kit';
import { ShoppingCartIcon } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { Customer, Receipt } from '../data';
import { yearReceipts } from '../ledger';
import type { CustKey } from '../messages';
import { type BuyColumn, purchaseColumns } from '../tables';
import type { CustomerStore } from '../useCustomers';

// PurchasesPanel is the Purchases tab (Detail pages rule 7): the receipts of
// the last twelve months, newest first, in a DataTable with its search box
// beside the tab's title.
export function PurchasesPanel({ c, store }: { c: Customer; store: CustomerStore }) {
  const { t, lang } = useT<CustKey>();
  const [query, setQuery] = useState('');
  const rows = useMemo(() => yearReceipts(c.id, store.receipts, store.today), [c.id, store.receipts, store.today]);
  const columns = useMemo(() => purchaseColumns({ t, lang }), [t, lang]);

  return (
    <DetailPage.Panel
      value="purchases"
      actions={
        rows.length > 0 && (
          <SearchInput
            size="sm"
            w={{ base: 'full', md: '60' }}
            value={query}
            onValueChange={({ value }) => setQuery(value)}
            placeholder={t('cust.buy.search')}
            aria-label={t('cust.buy.search')}
          />
        )
      }
    >
      <DataTable.Root<Receipt, BuyColumn>
        rows={rows}
        columns={columns}
        rowKey={(r) => r.no}
        defaultSort={{ key: 'at', desc: true }}
        search={textMatch((r) => [r.no, ...r.items])}
        query={query}
        onQueryChange={({ query: q }) => setQuery(q)}
        label={t('cust.buy.label', { name: c.name })}
        size="sm"
      >
        <DataTable.Table
          empty={
            <EmptyState.Root size="sm">
              <EmptyState.Indicator>
                <ShoppingCartIcon />
              </EmptyState.Indicator>
              <EmptyState.Title>{t('cust.buy.empty')}</EmptyState.Title>
              <EmptyState.Description>{t('cust.buy.emptyHint')}</EmptyState.Description>
            </EmptyState.Root>
          }
        />
        <DataTable.Pagination />
      </DataTable.Root>
    </DetailPage.Panel>
  );
}
