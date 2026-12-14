import { DataTable, DetailPage, EmptyState, useT } from '@wargasipil/san-ui-kit';
import { FileTextIcon } from 'lucide-react';
import { useMemo } from 'react';
import type { Customer, Prescription } from '../data';
import type { CustKey } from '../messages';
import { prescriptionColumns, type RxColumn } from '../tables';
import type { CustomerStore } from '../useCustomers';

// PrescriptionsPanel is the Prescriptions tab (Detail pages rule 7): the
// customer's prescriptions, newest first, Active or Done.
export function PrescriptionsPanel({ c, store }: { c: Customer; store: CustomerStore }) {
  const { t, lang } = useT<CustKey>();
  const rows = useMemo(() => store.prescriptions.filter((p) => p.customer === c.id), [store.prescriptions, c.id]);
  const columns = useMemo(() => prescriptionColumns({ t, lang }), [t, lang]);

  return (
    <DetailPage.Panel value="prescriptions">
      <DataTable.Root<Prescription, RxColumn>
        rows={rows}
        columns={columns}
        rowKey={(p) => p.no}
        defaultSort={{ key: 'date', desc: true }}
        label={t('cust.rx.label', { name: c.name })}
        size="sm"
      >
        <DataTable.Table
          empty={
            <EmptyState.Root size="sm">
              <EmptyState.Indicator>
                <FileTextIcon />
              </EmptyState.Indicator>
              <EmptyState.Title>{t('cust.rx.empty')}</EmptyState.Title>
              <EmptyState.Description>{t('cust.rx.emptyHint')}</EmptyState.Description>
            </EmptyState.Root>
          }
        />
      </DataTable.Root>
    </DetailPage.Panel>
  );
}
