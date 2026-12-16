import { confirm, formatMoney, notify, useT } from '@wargasipil/san-ui-kit';
import { useMemo, useState } from 'react';
import { ShopFrame, shopName } from '../../shared/ShopFrame';
import { exampleParam } from '../../shared/links';
import type { AccountRow } from './columns';
import type { Account } from './data';
import { dayOf, lastActivity, totalsOf } from './ledger';
import type { CashKey } from './messages';
import type { AccountActions } from './parts/AccountMenu';
import { DetailView } from './parts/DetailView';
import { ListView } from './parts/ListView';
import { RecordDialog } from './parts/RecordDialog';
import { TransferDialog } from './parts/TransferDialog';
import { useCashBank } from './useCashBank';
import { lastLine, subLine } from './words';

interface DialogState {
  open: boolean;
  // account is where the dialog starts (Move from, Record on).
  account?: string;
  // n gives the dialog a new key each time it opens, so it starts empty.
  n: number;
}

// The shop's money in one example (the "Kas & bank" menu item):
//   - the list (guidelines section 6, rule 1): the totals, then the open
//     table of accounts grouped by type, with Move as the row's fast button;
//   - the detail page of an account (section 5, "Detail pages"): Summary,
//     Statement, and Reconcile balance (Count cash for a cash account), with
//     a warning while that check is due;
//   - the dialogs Move money and Record transaction (section 6, "Creating
//     things"). Saving changes the balances and the statements in memory.
// An app has a route for the list and one per account (/cash/ops); here a
// state switches between them.
export default function CashBankPage() {
  const i18n = useT<CashKey>();
  const { t, lang } = i18n;
  const store = useCashBank();
  const [shown, setShown] = useState<string | null>(() => exampleParam('account'));
  const [tab, setTab] = useState(() => exampleParam('tab') ?? 'summary');
  const [transfer, setTransfer] = useState<DialogState>({ open: false, n: 0 });
  const [record, setRecord] = useState<DialogState>({ open: false, n: 0 });
  const current = shown === null ? undefined : store.accounts.find((a) => a.id === shown && a.status === 'active');

  const openAccount = (id: string) => {
    setShown(id);
    setTab('summary');
  };
  const notBuilt = () => notify(t('cash.notBuilt'), 'info', t('cash.notBuiltHint'));
  const moveFrom = (account?: string) => setTransfer((d) => ({ open: true, account, n: d.n + 1 }));
  const recordOn = (account?: string) => setRecord((d) => ({ open: true, account, n: d.n + 1 }));

  const archive = async (a: Account) => {
    const ok = await confirm({
      title: t('cash.archive.title', { name: a.name }),
      description: t('cash.archive.text', { balance: formatMoney(store.balance(a.id), lang) }),
      confirmLabel: t('cash.archive.confirm'),
      destructive: true,
      onConfirm: () => store.archive(a.id),
    });
    if (ok) {
      notify(t('cash.archived', { name: a.name }), 'success');
      setShown(null);
    }
  };

  const actions: AccountActions = { open: (a) => openAccount(a.id), move: (a) => moveFrom(a.id), edit: notBuilt, archive };

  const rows = useMemo<AccountRow[]>(
    () =>
      store.active.map((account) => {
        const todays = store.txns.filter((x) => x.account === account.id && x.at.startsWith(store.nowAt.slice(0, 10)));
        return {
          account,
          balance: store.balance(account.id),
          sub: subLine(account, store.byId, i18n),
          last: lastLine(lastActivity(store.txns, account.id, dayOf(store.nowAt)), account, todays, store.byId, i18n),
        };
      }),
    [store, i18n],
  );
  const totals = useMemo(() => totalsOf(store.accounts, store.txns), [store.accounts, store.txns]);

  return (
    <ShopFrame page="money" pages={['money']} onNavigate={() => setShown(null)}>
      {current ? (
        <DetailView
          account={current}
          store={store}
          tab={tab}
          onTabChange={setTab}
          handlers={{
            move: () => moveFrom(current.id),
            record: () => recordOn(current.id),
            edit: notBuilt,
            archive: () => archive(current),
          }}
          onBack={() => setShown(null)}
          onOpenAccount={openAccount}
        />
      ) : (
        <ListView shop={shopName} rows={rows} totals={totals} actions={actions} onMove={() => moveFrom()} onAdd={notBuilt} />
      )}
      <TransferDialog
        key={`move-${transfer.n}`}
        open={transfer.open}
        onOpenChange={({ open }) => setTransfer((d) => ({ ...d, open }))}
        store={store}
        from={transfer.account}
      />
      <RecordDialog
        key={`record-${record.n}`}
        open={record.open}
        onOpenChange={({ open }) => setRecord((d) => ({ ...d, open }))}
        store={store}
        account={record.account}
      />
    </ShopFrame>
  );
}
