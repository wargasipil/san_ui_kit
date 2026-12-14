import { Heading } from '@chakra-ui/react';
import { DataTable, DetailPage, EmptyState, notify, useT } from '@wargasipil/san-ui-kit';
import { WalletIcon } from 'lucide-react';
import { useMemo } from 'react';
import { type BillColumn, billColumns } from '../billColumns';
import { purchaseHref } from '../links';
import type { Supplier, SupPayment } from '../data';
import type { Bill } from '../ledger';
import type { SupKey } from '../messages';
import { type PaidColumn, paidColumns } from '../paidColumns';
import type { SupplierStore } from '../useSuppliers';
import type { BillActions } from './BillEnd';

export interface BillsPanelProps {
  s: Supplier;
  store: SupplierStore;
  // onPay opens the Pay bills dialog on one bill.
  onPay(po: string): void;
}

// BillsPanel is the Bills & payments tab (Detail pages rule 7), the
// supplier's ledger: a bill per received PO, the unpaid ones first, then the
// latest due, with the due day in red when it has passed, what is left and
// the status; Pay on the bills with something left. Under it the payments
// made, newest first. Each PO number opens the PO (Purchase orders example).
export function BillsPanel({ s, store, onPay }: BillsPanelProps) {
  const { t, n, lang } = useT<SupKey>();
  // The latest due first; sorted by status, what is still owed comes on top.
  const rows = useMemo(() => store.bills.filter((b) => b.supplier === s.code).reverse(), [store.bills, s.code]);
  const actions = useMemo<BillActions>(
    () => ({
      pay: onPay,
      showOrder: (po) => location.assign(purchaseHref(po)),
      copy: (po) => {
        void navigator.clipboard?.writeText(po).catch(() => undefined);
        notify(t('sup.bill.copied'), 'success', po);
      },
    }),
    [onPay, t],
  );
  const columns = useMemo(
    () => billColumns({ t, n, lang, today: store.today, actions }),
    [t, n, lang, store.today, actions],
  );
  const payments = useMemo(() => store.payments.filter((p) => p.supplier === s.code), [store.payments, s.code]);
  const paid = useMemo(() => paidColumns({ t, lang }), [t, lang]);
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
      <Heading as="h3" textStyle="sm" fontWeight="semibold" mt="6" mb="2">
        {t('sup.paid.title')}
      </Heading>
      <DataTable.Root<SupPayment, PaidColumn>
        rows={payments}
        columns={paid}
        rowKey={(p) => `${p.po}-${p.day.year}${p.day.month}${p.day.day}-${p.amount}`}
        defaultSort={{ key: 'day', desc: true }}
        label={t('sup.paid.label', { name: s.name })}
        size="sm"
        pageSize={5}
        data-testid="supplier-payments"
      >
        <DataTable.Table
          empty={
            <EmptyState.Root size="sm">
              <EmptyState.Title>{t('sup.paid.empty')}</EmptyState.Title>
            </EmptyState.Root>
          }
        />
        <DataTable.Pagination />
      </DataTable.Root>
    </DetailPage.Panel>
  );
}
