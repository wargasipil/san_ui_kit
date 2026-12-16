import { AppShell, DetailPage, StatusBadge, useT } from '@wargasipil/san-ui-kit';
import { type MouseEvent, useMemo } from 'react';
import type { Account } from '../data';
import { checkTab, type HeaderHandlers, headerActions, tabsOf, warningsOf } from '../detail';
import { isOverdue, maskNumber } from '../ledger';
import type { CashKey } from '../messages';
import { typeIcon } from '../typeIcons';
import type { CashStore } from '../useCashBank';
import { CountPanel } from './CountPanel';
import { ReconcilePanel } from './ReconcilePanel';
import { StatementPanel } from './StatementPanel';
import { SummaryPanel } from './SummaryPanel';

export interface DetailViewProps {
  account: Account;
  store: CashStore;
  tab: string;
  onTabChange(tab: string): void;
  handlers: HeaderHandlers;
  onBack(): void;
  // onOpenAccount opens another account (the other side of a transfer).
  onOpenAccount(id: string): void;
}

// DetailView is one account's page (guidelines section 5, "Detail pages"):
// the header (type icon, name and status, "type · number · holder", Move,
// Record transaction, "..."), the warning while a check is due, and the tabs:
// Summary, then Money with the Statement and Reconcile balance (Count cash
// for a cash account).
export function DetailView({ account, store, tab, onTabChange, handlers, onBack, onOpenAccount }: DetailViewProps) {
  const i18n = useT<CashKey>();
  const { t } = i18n;
  const overdue = isOverdue(account, store.today);
  const movements = useMemo(() => store.txns.filter((x) => x.account === account.id).length, [store.txns, account.id]);
  const tabs = useMemo(() => tabsOf(t, account, movements, overdue), [t, account, movements, overdue]);
  const warnings = useMemo(() => warningsOf(i18n, account, overdue), [i18n, account, overdue]);
  const Icon = typeIcon[account.type];
  const subtitle = [
    t(`cash.kind.${account.type}` as CashKey),
    account.number ? maskNumber(account.number) : t(account.place === 'safe' ? 'cash.place.safe' : 'cash.place.shop'),
    account.holder ? t('cash.holder', { holder: account.holder }) : '',
  ]
    .filter(Boolean)
    .join(' · ');
  const back = {
    label: t('cash.back'),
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
          media={<Icon />}
          title={account.name}
          status={<StatusBadge status="passed" size="sm" label={t('cash.active')} />}
          subtitle={subtitle}
          actions={headerActions(t, handlers)}
        />
        <DetailPage.Warnings items={warnings} />
        <DetailPage.Tabs>
          <SummaryPanel account={account} store={store} />
          <StatementPanel account={account} store={store} onOpenAccount={onOpenAccount} />
          {checkTab(account) === 'count' ? (
            <CountPanel account={account} store={store} />
          ) : (
            <ReconcilePanel account={account} store={store} />
          )}
        </DetailPage.Tabs>
      </DetailPage.Root>
    </AppShell.Page>
  );
}
