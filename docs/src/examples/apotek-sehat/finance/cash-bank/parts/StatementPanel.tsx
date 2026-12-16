import { chakra } from '@chakra-ui/react';
import { confirm, DataTable, DetailPage, EmptyState, formatMoney, formatShortDate, notify, textMatch, useT } from '@wargasipil/san-ui-kit';
import { useMemo, useState } from 'react';
import type { Account, Txn } from '../data';
import { dayOf, monthsOf, withRunning } from '../ledger';
import type { CashKey } from '../messages';
import { type StatementColumn, statementColumnsOf, type StatementRow } from '../statementColumns';
import type { CashStore } from '../useCashBank';
import { describe } from '../words';
import { type Month, MonthMenu } from './MonthMenu';
import { SegmentSwitch } from './SegmentSwitch';
import type { TxnActions } from './TxnMenu';

type Direction = 'all' | 'in' | 'out';

const search = textMatch<StatementRow>((r) => [r.main, r.sub, r.txn.ref]);

export interface StatementPanelProps {
  account: Account;
  store: CashStore;
  onOpenAccount(id: string): void;
}

// StatementPanel is the Statement tab (guidelines section 5, "Detail pages",
// rule 7): All / In / Out and the month on the panel's heading, then a
// DataTable of the month's movements, newest first, each with the balance
// right after it. The balance is worked out over every movement, so a
// filter never changes it.
export function StatementPanel({ account, store, onOpenAccount }: StatementPanelProps) {
  const i18n = useT<CashKey>();
  const { t, lang } = i18n;
  const [direction, setDirection] = useState<Direction>('all');
  const months = useMemo(() => monthsOf(store.txns, account.id), [store.txns, account.id]);
  const [month, setMonth] = useState<Month>(() => months[0] ?? { year: store.today.year, month: store.today.month });

  const rows = useMemo<StatementRow[]>(
    () =>
      withRunning(account, store.txns)
        .filter(({ txn }) => {
          const d = dayOf(txn.at);
          if (d.year !== month.year || d.month !== month.month) return false;
          return direction === 'all' || (direction === 'in' ? txn.amount >= 0 : txn.amount < 0);
        })
        .map(({ txn, balance }) => ({
          txn,
          balance,
          ...describe(txn, account, store.byId, i18n),
          otherName: txn.other ? store.byId(txn.other)?.name : undefined,
        })),
    [account, store.txns, store.byId, month, direction, i18n],
  );

  const actions = useMemo<TxnActions>(
    () => ({
      openOther: onOpenAccount,
      showProof: (txn: Txn) => notify(t('cash.txn.proofShown', { name: txn.proof ?? '' }), 'info'),
      copy: (text: string) => {
        void navigator.clipboard?.writeText(text).catch(() => undefined);
        notify(t('cash.txn.copied'), 'success', text);
      },
      remove: async (txn: Txn) => {
        const ok = await confirm({
          title: t('cash.txn.deleteTitle'),
          description: t('cash.txn.deleteText', {
            amount: formatMoney(txn.amount, lang),
            date: formatShortDate(dayOf(txn.at), lang),
            name: account.name,
          }),
          confirmLabel: t('cash.txn.delete'),
          destructive: true,
          onConfirm: () => store.remove(txn.id),
        });
        if (ok) notify(t('cash.txn.deleted'), 'success');
      },
    }),
    [onOpenAccount, t, lang, account.name, store],
  );
  const columns = useMemo(() => statementColumnsOf({ t, lang, actions }), [t, lang, actions]);

  const filters = (
    <chakra.div display="flex" gap="2" flexWrap="wrap" justifyContent="flex-end">
      <SegmentSwitch<Direction>
        label={t('cash.statement.show')}
        value={direction}
        onChange={setDirection}
        options={[
          { value: 'all', label: t('cash.statement.all') },
          { value: 'in', label: t('cash.statement.in') },
          { value: 'out', label: t('cash.statement.out') },
        ]}
        testId="direction"
      />
      <MonthMenu months={months} value={month} onChange={setMonth} />
    </chakra.div>
  );

  return (
    <DetailPage.Panel value="statement" actions={filters}>
      <DataTable.Root<StatementRow, StatementColumn>
        rows={rows}
        columns={columns}
        rowKey={(r) => r.txn.id}
        defaultSort={{ key: 'time', desc: true }}
        search={search}
        label={t('cash.statement.label', { name: account.name })}
      >
        <DataTable.Toolbar>
          <DataTable.Search placeholder={t('cash.statement.search')} />
        </DataTable.Toolbar>
        <DataTable.Table
          empty={
            <EmptyState.Root size="sm">
              <EmptyState.Title>{t('cash.statement.empty')}</EmptyState.Title>
              <EmptyState.Description>{t('cash.statement.emptyHint')}</EmptyState.Description>
            </EmptyState.Root>
          }
        />
        <DataTable.Pagination />
      </DataTable.Root>
    </DetailPage.Panel>
  );
}
