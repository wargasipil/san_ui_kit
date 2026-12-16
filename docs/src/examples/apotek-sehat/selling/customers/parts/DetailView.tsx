import { chakra } from '@chakra-ui/react';
import { AppShell, DetailPage, useT } from '@wargasipil/san-ui-kit';
import { type MouseEvent, useMemo } from 'react';
import type { Customer } from '../data';
import { type HeaderHandlers, headerActions, tabsOf, warningsOf } from '../detail';
import { yearReceipts } from '../ledger';
import type { CustKey } from '../messages';
import type { CustomerStore } from '../useCustomers';
import { initialsOf, monthYear } from '../words';
import { IdBadges } from './IdBadges';
import { PrescriptionsPanel } from './PrescriptionsPanel';
import { PurchasesPanel } from './PurchasesPanel';
import { ReceivablesPanel } from './ReceivablesPanel';
import { SummaryPanel } from './SummaryPanel';

export interface DetailViewProps {
  c: Customer;
  store: CustomerStore;
  tab: string;
  onTabChange(tab: string): void;
  handlers: HeaderHandlers;
  // onReceive opens Receive payment on one purchase on credit.
  onReceive(no: string): void;
  onBack(): void;
}

// DetailView is one customer's page (guidelines section 5, "Detail pages"):
// the header (initials, name with its BPJS / NPWP badge, "phone · customer
// since", Edit, Sell to this customer, "..."), the allergy warning (red) and
// the money owed (amber) on every tab, and the tabs: Summary, History with
// the purchases and prescriptions, Money with what is owed.
export function DetailView({ c, store, tab, onTabChange, handlers, onReceive, onBack }: DetailViewProps) {
  const i18n = useT<CustKey>();
  const { t, lang } = i18n;
  const owed = useMemo(() => store.receivables.filter((r) => r.customer === c.id), [store.receivables, c.id]);
  const tabs = useMemo(
    () =>
      tabsOf(t, {
        purchases: yearReceipts(c.id, store.receipts, store.today).length,
        prescriptions: store.prescriptions.filter((p) => p.customer === c.id).length,
        owed: owed.length,
      }),
    [t, c.id, store.receipts, store.prescriptions, store.today, owed],
  );
  const warnings = useMemo(() => warningsOf(i18n, c, owed, store.today), [i18n, c, owed, store.today]);
  const back = {
    label: t('cust.back'),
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
              {initialsOf(c.name)}
            </chakra.span>
          }
          title={c.name}
          status={<IdBadges c={c} />}
          subtitle={[c.phone, t('cust.since', { date: monthYear(c.added, lang) })].filter(Boolean).join(' · ')}
          actions={headerActions(t, handlers)}
        />
        <DetailPage.Warnings items={warnings} />
        <DetailPage.Tabs>
          <SummaryPanel c={c} store={store} />
          <PurchasesPanel c={c} store={store} />
          <PrescriptionsPanel c={c} store={store} />
          <ReceivablesPanel c={c} store={store} onReceive={onReceive} onShowPurchases={() => onTabChange('purchases')} />
        </DetailPage.Tabs>
      </DetailPage.Root>
    </AppShell.Page>
  );
}
