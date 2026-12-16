import { DataTable, DetailPage, EmptyState, useT } from '@wargasipil/san-ui-kit';
import { ClipboardListIcon } from 'lucide-react';
import { useMemo } from 'react';
import { purchaseHref } from '../links';
import type { Supplier } from '../data';
import type { SupKey } from '../messages';
import { type OrderColumn, orderColumns } from '../orderColumns';
import type { SupplierStore } from '../useSuppliers';

// OrdersPanel is the Orders (PO) tab (Detail pages rule 7): every PO sent to
// this supplier, newest first, in a DataTable that sorts on every column.
// A row opens the PO in the Purchase orders example.
export function OrdersPanel({ s, store }: { s: Supplier; store: SupplierStore }) {
  const { t, lang } = useT<SupKey>();
  const rows = useMemo(() => store.orders.filter((o) => o.supplier === s.code), [store.orders, s.code]);
  const columns = useMemo(() => orderColumns({ t, lang }), [t, lang]);
  return (
    <DetailPage.Panel value="orders">
      <DataTable.Root<(typeof rows)[number], OrderColumn>
        rows={rows}
        columns={columns}
        rowKey={(o) => o.no}
        defaultSort={{ key: 'date', desc: true }}
        onRowClick={(o) => location.assign(purchaseHref(o.no))}
        label={t('sup.ord.label', { name: s.name })}
        size="sm"
      >
        <DataTable.Table
          empty={
            <EmptyState.Root size="sm">
              <EmptyState.Indicator>
                <ClipboardListIcon />
              </EmptyState.Indicator>
              <EmptyState.Title>{t('sup.ord.empty')}</EmptyState.Title>
              <EmptyState.Description>{t('sup.ord.emptyHint')}</EmptyState.Description>
            </EmptyState.Root>
          }
        />
        <DataTable.Pagination />
      </DataTable.Root>
    </DetailPage.Panel>
  );
}
