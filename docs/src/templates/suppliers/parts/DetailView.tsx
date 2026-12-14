import { chakra } from '@chakra-ui/react';
import { AppShell, DetailPage, useT } from '@wargasipil/san-ui-kit';
import { type MouseEvent, useMemo } from 'react';
import { statusBadge } from '../columns';
import type { Supplier } from '../data';
import { type HeaderHandlers, headerActions, tabsOf, warningsOf } from '../detail';
import { dueState, leftOf } from '../ledger';
import { medicinesOf } from '../medicines';
import type { SupKey } from '../messages';
import type { SupplierStore } from '../useSuppliers';
import { initialsOf } from '../words';
import { BillsPanel } from './BillsPanel';
import { OrdersPanel } from './OrdersPanel';
import { PricesPanel } from './PricesPanel';
import { SummaryPanel } from './SummaryPanel';

export interface DetailViewProps {
  s: Supplier;
  store: SupplierStore;
  tab: string;
  onTabChange(tab: string): void;
  handlers: HeaderHandlers;
  // onPayBill opens Pay bills on one bill (a bill row's fast button).
  onPayBill(po: string): void;
  onBack(): void;
}

// DetailView is one supplier's page (guidelines section 5, "Detail pages"):
// the header (logo, name and status, "code · city", Pay bills, Create PO,
// "..."), the warnings of bills past due or due soon on every tab, and the
// tabs: Summary, then Purchasing with the POs, the bills and the medicines.
export function DetailView({ s, store, tab, onTabChange, handlers, onPayBill, onBack }: DetailViewProps) {
  const i18n = useT<SupKey>();
  const { t } = i18n;
  const mine = useMemo(() => store.bills.filter((b) => b.supplier === s.code), [store.bills, s.code]);
  const unpaid = useMemo(() => mine.filter((b) => leftOf(b) > 0), [mine]);
  const tabs = useMemo(
    () =>
      tabsOf(t, {
        orders: store.orders.filter((o) => o.supplier === s.code).length,
        unpaid: unpaid.length,
        due: unpaid.some((b) => ['late', 'soon'].includes(dueState(b, store.today))),
        medicines: medicinesOf(s.code, store.orders).length,
      }),
    [t, store.orders, store.today, s.code, unpaid],
  );
  const warnings = useMemo(() => warningsOf(i18n, unpaid, store.today), [i18n, unpaid, store.today]);
  const back = {
    label: t('sup.back'),
    onClick: (e: MouseEvent) => {
      e.preventDefault();
      onBack();
    },
  };

  return (
    <AppShell.Page width="detail" back={{ onClick: onBack }}>
      <DetailPage.Root tabs={tabs} value={tab} onValueChange={({ value }) => onTabChange(value)}>
        <DetailPage.Header
          back={back}
          media={
            <chakra.span fontWeight="bold" textStyle="lg">
              {initialsOf(s.name)}
            </chakra.span>
          }
          title={s.name}
          status={statusBadge(s, t)}
          subtitle={[s.code, s.city].filter(Boolean).join(' · ')}
          actions={headerActions(t, s, unpaid.length > 0 && s.status === 'active', handlers)}
        />
        <DetailPage.Warnings items={warnings} />
        <DetailPage.Tabs>
          <SummaryPanel s={s} store={store} />
          <OrdersPanel s={s} store={store} />
          <BillsPanel s={s} store={store} onPay={onPayBill} onShowOrders={() => onTabChange('orders')} />
          <PricesPanel s={s} store={store} />
        </DetailPage.Tabs>
      </DetailPage.Root>
    </AppShell.Page>
  );
}
