import { confirm, notify, useT } from '@wargasipil/san-ui-kit';
import { useMemo, useState } from 'react';
import { buySuppliers, supplierOf } from '../../shared/buying/data';
import { type BuyOrder, poStatus } from '../../shared/buying/orders';
import { exampleParam } from '../../shared/links';
import { ShopFrame } from '../../shared/ShopFrame';
import { signedIn, warehouseName } from './data';
import type { Period, Quick } from './filter';
import { fillSuggestions, formOf, newForm, type PoForm } from './form';
import type { PoKey } from './messages';
import { applyPayment } from './pay';
import { DetailView } from './parts/DetailView';
import { FormView } from './parts/FormView';
import { ListView } from './parts/ListView';
import { PayDialog } from './parts/PayDialog';
import { ReceiveDialog } from './parts/ReceiveDialog';
import type { PoActions } from './parts/RowMenu';
import { receiveCount } from './receive';
import { usePurchases } from './usePurchases';
import { countText, money, unitOfLines } from './words';

interface FormState {
  start: PoForm;
  editing?: string;
}

interface DialogState {
  no: string;
  open: boolean;
  // n gives the dialog a new key each time it opens, so it starts afresh.
  n: number;
}

// The first form: ?new=1 (and &supplier=PEM-001) opens Create PO.
function firstForm(): FormState | null {
  if (exampleParam('new') !== '1') return null;
  const code = exampleParam('supplier') ?? '';
  return { start: newForm(buySuppliers.some((s) => s.code === code) ? code : '') };
}

// The purchase orders of a pharmacy (Purchasing > Purchase orders), in one example:
//   - the list (guidelines section 6, rule 1): Needs action first, the quick
//     state chips with their counts, the fast button that follows the state;
//   - a PO's page: a document (Detail pages rule 2) with its five-step track;
//   - Create PO on its own page (FormPage), also for Edit (drafts),
//     Duplicate and Restock suggestions;
//   - the dialogs Receive goods and Pay. A PO received and paid in full
//     closes by itself.
// An app has a route for the list, one per PO (/purchases/PO-2612-018) and
// one for Create PO; here a state switches between them (?no= and ?new=1
// open them, as the Suppliers example's links do).
export default function PurchasesPage() {
  const { t, lang } = useT<PoKey>();
  const store = usePurchases();
  const [shown, setShown] = useState<string | null>(() => exampleParam('no'));
  const [form, setForm] = useState<FormState | null>(firstForm);
  const [period, setPeriod] = useState<Period>('month');
  const [quick, setQuick] = useState<Quick>('action');
  const [supplier, setSupplier] = useState<string | null>(null);
  const [receiving, setReceiving] = useState<DialogState | null>(null);
  const [paying, setPaying] = useState<DialogState | null>(null);
  const current = store.byNo(shown);
  const toReceive = store.byNo(receiving?.no ?? null);
  const toPay = store.byNo(paying?.no ?? null);

  const actions = useMemo<PoActions>(
    () => ({
      open: (o) => setShown(o.no),
      send: async (o) => {
        await store.send(o.no);
        notify(t('po.sentTo', { no: o.no, name: supplierOf(o.supplier).name }), 'success');
      },
      receive: (o) => setReceiving((d) => ({ no: o.no, open: true, n: (d?.n ?? 0) + 1 })),
      pay: (o) => setPaying((d) => ({ no: o.no, open: true, n: (d?.n ?? 0) + 1 })),
      edit: (o) => setForm({ start: formOf(o, false), editing: o.no }),
      duplicate: (o) => setForm({ start: formOf(o, true) }),
      print: (o) => notify(t('po.printed', { no: o.no }), 'success'),
      returnGoods: (o) => notify(t('po.returnInfo'), 'info', t('po.returnHint', { no: o.no })),
      cancel: async (o) => {
        const ok = await confirm({
          title: t('po.cancelTitle', { no: o.no }),
          description: t('po.cancelText'),
          confirmLabel: t('po.cancel'),
          destructive: true,
          onConfirm: () => store.cancel(o.no),
        });
        if (ok) notify(t('po.cancelled', { no: o.no }), 'success');
      },
    }),
    [t, store],
  );

  // save sends the form and opens the PO's page.
  const save = async (f: PoForm, send: boolean) => {
    const no = await store.save(f, send, form?.editing);
    notify(send ? t('po.sentTo', { no, name: supplierOf(f.supplier).name }) : t('po.savedDraft', { no }), 'success');
    setForm(null);
    setShown(no);
  };

  const paid = (o: BuyOrder, amount: number, closed: boolean) =>
    notify(closed ? t('po.paidClosed', { no: o.no }) : t('po.paidDone', { amount: money(amount, lang) }), 'success');

  return (
    <ShopFrame
      page="purchases"
      pages={['purchases']}
      onNavigate={() => {
        setForm(null);
        setShown(null);
      }}
    >
      {form ? (
        <FormView key={form.editing ?? 'new'} start={form.start} editing={form.editing} onCancel={() => setForm(null)} onSave={save} />
      ) : current ? (
        <DetailView o={current} actions={actions} onBack={() => setShown(null)} />
      ) : (
        <ListView
          orders={store.orders}
          actions={actions}
          period={period}
          onPeriod={setPeriod}
          quick={quick}
          onQuick={setQuick}
          supplier={supplier}
          onSupplier={setSupplier}
          onNew={() => setForm({ start: newForm() })}
          onRestock={() => setForm({ start: fillSuggestions(newForm()) })}
        />
      )}
      {receiving && toReceive && (
        <ReceiveDialog
          key={`receive-${receiving.n}`}
          o={toReceive}
          open={receiving.open}
          onOpenChange={({ open }) => setReceiving((d) => d && { ...d, open })}
          onReceive={async (f) => {
            await store.receive(toReceive.no, f);
            const count = countText(t, receiveCount(f), unitOfLines(f.lines));
            notify(t('po.receivedInto', { count, warehouse: warehouseName(toReceive.warehouse) }), 'success');
          }}
        />
      )}
      {paying && toPay && (
        <PayDialog
          key={`pay-${paying.n}`}
          o={toPay}
          open={paying.open}
          onOpenChange={({ open }) => setPaying((d) => d && { ...d, open })}
          onPay={async (f) => {
            await store.pay(toPay.no, f);
            paid(toPay, f.amount ?? 0, poStatus(applyPayment(toPay, f, signedIn)) === 'closed');
          }}
        />
      )}
    </ShopFrame>
  );
}
