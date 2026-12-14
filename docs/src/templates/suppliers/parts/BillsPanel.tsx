import { DataTable, DetailPage, EmptyState, notify, useT } from '@wargasipil/san-ui-kit';
import { WalletIcon } from 'lucide-react';
import { useMemo } from 'react';
import { type BillColumn, billColumns } from '../billColumns';
import type { Supplier } from '../data';
import type { Bill } from '../ledger';
import type { SupKey } from '../messages';
import type { SupplierStore } from '../useSuppliers';
import type { BillActions } from './BillEnd';

export interface BillsPanelProps {
  s: Supplier;
  store: SupplierStore;
  // onPay opens the Pay bills dialog on one bill.
  onPay(po: string): void;
  // onShowOrders opens the Orders (PO) tab.
  onShowOrders(): void;
}

// BillsPanel is the Bills & payments tab (Detail pages rule 7): a bill per
// received PO, the unpaid ones first, then the latest due, with the due day in red when it has
// passed, what is left and the status; Pay on the bills with something left.
export function BillsPanel({ s, store, onPay, onShowOrders }: BillsPanelProps) {
  const { t, n, lang } = useT<SupKey>();
  // The latest due first; sorted by status, what is still owed comes on top.
  const rows = useMemo(() => store.bills.filter((b) => b.supplier === s.code).reverse(), [store.bills, s.code]);
  const actions = useMemo<BillActions>(
    () => ({
      pay: onPay,
      showOrder: onShowOrders,
      copy: (po) => {
        void navigator.clipboard?.writeText(po).catch(() => undefined);
        notify(t('sup.bill.copied'), 'success', po);
      },
    }),
    [onPay, onShowOrders, t],
  );
  const columns = useMemo(
    () => billColumns({ t, n, lang, today: store.today, actions }),
    [t, n, lang, store.today, actions],
  );
  return (
    <DetailPage.Panel value="bills">
      <DataTable.Root<Bill, BillColumn>
        rows={rows}
        columns={columns}
        rowKey={(b) => b.po}
        defaultSort={{ key: 'status' }}
        label={t('sup.bill.label', { name: s.name })}
        size="sm"
      >
        <DataTable.Table
          empty={
            <EmptyState.Root size="sm">
              <EmptyState.Indicator>
                <WalletIcon />
              </EmptyState.Indicator>
              <EmptyState.Title>{t('sup.bill.empty')}</EmptyState.Title>
              <EmptyState.Description>{t('sup.bill.emptyHint')}</EmptyState.Description>
            </EmptyState.Root>
          }
        />
        <DataTable.Pagination />
      </DataTable.Root>
    </DetailPage.Panel>
  );
}
