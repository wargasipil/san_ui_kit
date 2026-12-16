import { confirm, notify, useT } from '@wargasipil/san-ui-kit';
import { useMemo, useState } from 'react';
import { ShopFrame, shopName } from '../../shared/ShopFrame';
import { exampleParam } from '../../shared/links';
import type { Customer } from './data';
import type { CustForm } from './form';
import { rowsOf } from './ledger';
import type { CustKey } from './messages';
import { CustomerDialog } from './parts/CustomerDialog';
import { DetailView } from './parts/DetailView';
import { ListView } from './parts/ListView';
import { ReceiveDialog } from './parts/ReceiveDialog';
import type { RowActions } from './parts/RowMenu';
import { useCustomers } from './useCustomers';

interface ReceiveState {
  open: boolean;
  id?: string;
  no?: string;
  // n gives the dialog a new key each time it opens, so it starts afresh.
  n: number;
}

// The customers of a pharmacy (the sidebar's Customers), in one example:
//   - the list (guidelines section 6, rule 1): search by name, phone or
//     BPJS number, Filter (has BPJS, has NPWP, needs attention), the open
//     table with the latest purchase first; no fast button on the rows;
//   - the detail page (section 5, "Detail pages"): Summary, History with the
//     purchases and prescriptions, Money with what is owed; an allergy in
//     the note is a red warning on every tab, money owed an amber one;
//   - the dialogs Add / Edit customer and Receive payment (section 6,
//     "Creating things"). After adding, the customer's page opens.
// An app has a route for the list and one per customer (/customers/C-0001);
// here a state switches between them. Sell to this customer only says what
// an app does: the cashier screen is a later example.
export default function CustomersPage() {
  const { t, n } = useT<CustKey>();
  const store = useCustomers();
  const [shown, setShown] = useState<string | null>(() => exampleParam('id'));
  const [tab, setTab] = useState(() => exampleParam('tab') ?? 'summary');
  const [dialog, setDialog] = useState<{ open: boolean; editing?: string }>({ open: false });
  const [receive, setReceive] = useState<ReceiveState>({ open: false, n: 0 });
  const current = shown === null ? undefined : store.list.find((c) => c.id === shown && c.status === 'active');
  const editing = store.list.find((c) => c.id === dialog.editing);
  const receiving = store.list.find((c) => c.id === receive.id);

  const open = (id: string) => {
    setShown(id);
    setTab('summary');
  };

  const actions: RowActions = {
    open: (c) => open(c.id),
    edit: (c) => setDialog({ open: true, editing: c.id }),
    sell: (c) => notify(t('cust.sell', { name: c.name }), 'info', t('cust.sellHint')),
    archive: async (c) => {
      const ok = await confirm({
        title: t('cust.archive.title', { name: c.name }),
        description: t('cust.archive.text'),
        confirmLabel: t('cust.archive.confirm'),
        destructive: true,
        onConfirm: () => store.setStatus([c.id], 'archived'),
      });
      if (ok) {
        notify(t('cust.archived', { name: c.name }), 'success');
        setShown(null);
      }
    },
  };

  const archiveMany = async (ids: string[]) => {
    const ok = await confirm({
      title: n('cust.archive.manyTitle', ids.length),
      description: t('cust.archive.manyText'),
      confirmLabel: t('cust.archive.confirm'),
      destructive: true,
      onConfirm: () => store.setStatus(ids, 'archived'),
    });
    if (ok) notify(n('cust.archivedMany', ids.length), 'success');
    return ok;
  };

  // save sends the dialog's form; a new customer's page opens after it.
  const save = async (form: CustForm) => {
    let saved: Customer;
    if (editing) {
      saved = await store.update(editing.id, form);
      notify(t('cust.saved', { name: saved.name }), 'success');
    } else {
      saved = await store.add(form);
      notify(t('cust.added', { name: saved.name }), 'success');
    }
    open(saved.id);
  };

  const rows = useMemo(
    () =>
      rowsOf(
        store.list.filter((c) => c.status === 'active'),
        store.receipts,
        store.receivables,
        store.prescriptions,
        store.today,
      ),
    [store.list, store.receipts, store.receivables, store.prescriptions, store.today],
  );

  return (
    <ShopFrame page="customers" pages={['customers']} onNavigate={() => setShown(null)}>
      {current ? (
        <DetailView
          c={current}
          store={store}
          tab={tab}
          onTabChange={setTab}
          handlers={{ sell: () => actions.sell(current), edit: () => actions.edit(current), archive: () => actions.archive(current) }}
          onReceive={(no) => setReceive((r) => ({ open: true, id: current.id, no, n: r.n + 1 }))}
          onBack={() => setShown(null)}
        />
      ) : (
        <ListView shop={shopName} rows={rows} actions={actions} onAdd={() => setDialog({ open: true })} onArchiveMany={archiveMany} />
      )}
      <CustomerDialog
        open={dialog.open}
        onOpenChange={({ open: o }) => setDialog((d) => ({ ...d, open: o }))}
        editing={editing}
        onSave={save}
      />
      {receiving && (
        <ReceiveDialog
          key={`receive-${receive.n}`}
          open={receive.open}
          onOpenChange={({ open: o }) => setReceive((r) => ({ ...r, open: o }))}
          c={receiving}
          store={store}
          no={receive.no}
        />
      )}
    </ShopFrame>
  );
}
