import { confirm, notify, useT } from '@wargasipil/san-ui-kit';
import { useMemo, useState } from 'react';
import { ShopFrame, shopName } from '../../shared/ShopFrame';
import { exampleParam } from '../../shared/links';
import type { Supplier } from './data';
import type { SupplierRow } from './filter';
import type { SupForm } from './form';
import { debtOf, listTotals, openOrders } from './ledger';
import type { SupKey } from './messages';
import { DetailView } from './parts/DetailView';
import { ListView } from './parts/ListView';
import { PayDialog } from './parts/PayDialog';
import type { RowActions } from './parts/RowMenu';
import { SupplierDialog } from './parts/SupplierDialog';
import { useSuppliers } from './useSuppliers';

interface PayState {
  open: boolean;
  code?: string;
  po?: string;
  // n gives the dialog a new key each time it opens, so it starts afresh.
  n: number;
}

// The suppliers of a pharmacy (Inventory > Suppliers), in one example:
//   - the list (guidelines section 6, rule 1): three tiles (owed, past due,
//     open POs), search, Filter (status, debt), the open table with Pay as
//     the fast button of the rows the shop owes;
//   - the detail page (section 5, "Detail pages"): Summary, then Purchasing
//     with the POs, the bills and the medicines with their last prices, and
//     a warning while a bill is past due or due soon;
//   - the dialogs Add / Edit supplier and Pay bills (section 6, "Creating
//     things"). Paying changes the bills, the tiles and the warning in memory.
// An app has a route for the list and one per supplier (/suppliers/PEM-001);
// here a state switches between them. The POs, their bills and payments are
// the Purchase orders example's (shared/buying): a PO number links to its
// page there, Create PO opens its Create PO for this supplier, and the
// Medicines & prices tab shows the prices agreed with the supplier.
export default function SuppliersPage() {
  const { t, n } = useT<SupKey>();
  const store = useSuppliers();
  const [shown, setShown] = useState<string | null>(() => exampleParam('code'));
  const [tab, setTab] = useState(() => exampleParam('tab') ?? 'summary');
  const [dialog, setDialog] = useState<{ open: boolean; editing?: string }>({ open: false });
  const [pay, setPay] = useState<PayState>({ open: false, n: 0 });
  const current = shown === null ? undefined : store.list.find((s) => s.code === shown);
  const editing = store.list.find((s) => s.code === dialog.editing);
  const paying = store.list.find((s) => s.code === pay.code);

  const open = (code: string) => {
    setShown(code);
    setTab('summary');
  };
  const payFor = (s: Supplier, po?: string) => setPay((p) => ({ open: true, code: s.code, po, n: p.n + 1 }));

  const actions: RowActions = {
    open: (s) => open(s.code),
    edit: (s) => setDialog({ open: true, editing: s.code }),
    pay: payFor,
    archive: async (s) => {
      const ok = await confirm({
        title: t('sup.archive.title', { name: s.name }),
        description: t('sup.archive.text'),
        confirmLabel: t('sup.archive.confirm'),
        destructive: true,
        onConfirm: () => store.setStatus([s.code], 'archived'),
      });
      if (ok) notify(t('sup.archived', { name: s.name }), 'success');
    },
    restore: async (s) => {
      await store.setStatus([s.code], 'active');
      notify(t('sup.restored', { name: s.name }), 'success');
    },
  };

  const archiveMany = async (codes: string[]) => {
    const ok = await confirm({
      title: n('sup.archive.manyTitle', codes.length),
      description: t('sup.archive.manyText'),
      confirmLabel: t('sup.archive.confirm'),
      destructive: true,
      onConfirm: () => store.setStatus(codes, 'archived'),
    });
    if (ok) notify(n('sup.archivedMany', codes.length), 'success');
    return ok;
  };

  // save sends the dialog's form; a new supplier's page opens after it.
  const save = async (form: SupForm) => {
    let saved: Supplier;
    if (editing) {
      saved = await store.update(editing.code, form);
      notify(t('sup.saved', { name: saved.name }), 'success');
    } else {
      saved = await store.add(form);
      notify(t('sup.added', { name: saved.name, code: saved.code }), 'success');
    }
    open(saved.code);
  };

  const rows = useMemo<SupplierRow[]>(
    () => store.list.map((s) => ({ s, debt: debtOf(s.code, store.bills, store.today), open: openOrders(store.orders, s.code) })),
    [store.list, store.bills, store.orders, store.today],
  );
  const totals = useMemo(
    () => listTotals(store.list, store.orders, store.bills, store.today),
    [store.list, store.orders, store.bills, store.today],
  );

  return (
    <ShopFrame page="suppliers" pages={['suppliers']} onNavigate={() => setShown(null)}>
      {current ? (
        <DetailView
          s={current}
          store={store}
          tab={tab}
          onTabChange={setTab}
          handlers={{
            pay: () => payFor(current),
            edit: () => actions.edit(current),
            archive: () => actions.archive(current),
            restore: () => actions.restore(current),
          }}
          onPayBill={(po) => payFor(current, po)}
          onBack={() => setShown(null)}
        />
      ) : (
        <ListView shop={shopName} rows={rows} totals={totals} actions={actions} onAdd={() => setDialog({ open: true })} onArchiveMany={archiveMany} />
      )}
      <SupplierDialog
        open={dialog.open}
        onOpenChange={({ open: o }) => setDialog((d) => ({ ...d, open: o }))}
        editing={editing}
        list={store.list}
        onSave={save}
      />
      {paying && (
        <PayDialog
          key={`pay-${pay.n}`}
          open={pay.open}
          onOpenChange={({ open: o }) => setPay((p) => ({ ...p, open: o }))}
          s={paying}
          store={store}
          po={pay.po}
        />
      )}
    </ShopFrame>
  );
}
