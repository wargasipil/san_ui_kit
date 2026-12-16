import { DataTable, DetailPage, EmptyState, useT } from '@wargasipil/san-ui-kit';
import { WalletIcon } from 'lucide-react';
import { useMemo } from 'react';
import type { Customer } from '../data';
import type { Receivable } from '../ledger';
import type { CustKey } from '../messages';
import { type OweColumn, receivableColumns } from '../tables';
import type { CustomerStore } from '../useCustomers';
import type { OweActions } from './OweEnd';

export interface ReceivablesPanelProps {
  c: Customer;
  store: CustomerStore;
  // onReceive opens Receive payment on one purchase.
  onReceive(no: string): void;
  onShowPurchases(): void;
}

// ReceivablesPanel is the Owed tab (Detail pages rule 7): the purchases on
// credit still open, the oldest due first, with the due day in red once it
// has passed and Receive payment as the row's fast button; an empty state
// when nothing is owed.
export function ReceivablesPanel({ c, store, onReceive, onShowPurchases }: ReceivablesPanelProps) {
  const { t, n, lang } = useT<CustKey>();
  const rows = useMemo(() => store.receivables.filter((r) => r.customer === c.id), [store.receivables, c.id]);
  const actions = useMemo<OweActions>(() => ({ receive: onReceive, showPurchases: onShowPurchases }), [onReceive, onShowPurchases]);
  const columns = useMemo(
    () => receivableColumns({ t, n, lang, today: store.today, actions }),
    [t, n, lang, store.today, actions],
  );

  return (
    <DetailPage.Panel value="receivables">
      <DataTable.Root<Receivable, OweColumn>
        rows={rows}
        columns={columns}
        rowKey={(r) => r.no}
        defaultSort={{ key: 'due' }}
        label={t('cust.owe.label', { name: c.name })}
        size="sm"
      >
        <DataTable.Table
          empty={
            <EmptyState.Root size="sm">
              <EmptyState.Indicator>
                <WalletIcon />
              </EmptyState.Indicator>
              <EmptyState.Title>{t('cust.owe.empty')}</EmptyState.Title>
              <EmptyState.Description>{t('cust.owe.emptyHint')}</EmptyState.Description>
            </EmptyState.Root>
          }
        />
      </DataTable.Root>
    </DetailPage.Panel>
  );
}
