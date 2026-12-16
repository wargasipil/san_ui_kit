import { confirm, notify, useT } from '@wargasipil/san-ui-kit';
import { useMemo, useState } from 'react';
import { exampleParam, stockHref } from '../../shared/links';
import { ShopFrame } from '../../shared/ShopFrame';
import type { WarehouseRow } from './columns';
import type { Warehouse } from './data';
import type { Move } from './history';
import type { WhKey } from './messages';
import { AddDialog } from './parts/AddDialog';
import { DetailView } from './parts/DetailView';
import { ListView } from './parts/ListView';
import type { WarehouseActions } from './parts/RowMenu';
import { TransferDialog } from './parts/TransferDialog';
import { countsOf, stockOf } from './stock';
import { useWarehouses } from './useWarehouses';

interface DialogState {
  open: boolean;
  // from is the warehouse Move stock starts from (the row's or the page's).
  from?: string;
  // n gives the dialog a new key each time it opens, so it starts empty.
  n: number;
}

// The shop's warehouses in one example (Inventory > Warehouses):
//   - the list (guidelines section 6, rule 1): the open table of warehouses
//     with their medicines, stock value and what needs attention, Move stock
//     as the row's fast button;
//   - the detail page of a warehouse (section 5, "Detail pages"): Summary,
//     the Stock group (stock per medicine, batches, movements, stock counts)
//     and Moves, each tab's content in its white card;
//   - the dialogs Move stock and Add warehouse (section 6, "Creating
//     things"). A move changes both warehouses' stock, their movements and
//     the Stock moves tab in memory; a request waits there until confirmed.
// An app has a route for the list and one per warehouse (/warehouses/depan);
// here a state switches between them.
export default function WarehousesPage() {
  const i18n = useT<WhKey>();
  const { t } = i18n;
  const store = useWarehouses();
  const [shown, setShown] = useState<string | null>(() => exampleParam('id'));
  const [tab, setTab] = useState(() => exampleParam('tab') ?? 'summary');
  const [transfer, setTransfer] = useState<DialogState>({ open: false, n: 0 });
  const [adding, setAdding] = useState(false);
  const current = store.byId(shown);

  const open = (id: string) => {
    setShown(id);
    setTab('summary');
  };
  const notBuilt = () => notify(t('wh.notBuilt'), 'info', t('wh.notBuiltHint'));
  const moveFrom = (from?: string) => setTransfer((d) => ({ open: true, from, n: d.n + 1 }));
  // Start stock count opens the warehouse's count sheet in the stock example
  // (its running count, or a new one).
  const count = (w: Warehouse) => {
    location.hash = stockHref('counts', { warehouse: w.id });
  };

  const archive = async (w: Warehouse) => {
    if (w.main) return notify(t('wh.archive.main'), 'warning', t('wh.archive.mainHint'));
    if ((store.stocks[w.id] ?? []).some((i) => stockOf(i) > 0)) {
      return notify(t('wh.archive.full', { name: w.name }), 'warning', t('wh.archive.fullHint'));
    }
    const ok = await confirm({
      title: t('wh.archive.title', { name: w.name }),
      description: t('wh.archive.text'),
      confirmLabel: t('wh.archive.confirm'),
      destructive: true,
      onConfirm: () => store.archive(w.id),
    });
    if (ok) {
      notify(t('wh.archived', { name: w.name }), 'success');
      setShown(null);
    }
  };

  const confirmMove = async (m: Move) => {
    try {
      await store.confirm(m.no);
      notify(t('wh.mv.confirmed', { no: m.no }), 'success');
    } catch {
      notify(t('wh.mv.cannot', { no: m.no }), 'error', t('wh.mv.cannotHint'));
    }
  };

  const actions: WarehouseActions = {
    open: (w) => open(w.id),
    move: (w) => moveFrom(w.id),
    count,
    edit: notBuilt,
    archive,
  };

  const rows = useMemo<WarehouseRow[]>(
    () => store.warehouses.map((w) => ({ w, counts: countsOf(store.stocks[w.id] ?? []) })),
    [store.warehouses, store.stocks],
  );

  return (
    <ShopFrame page="warehouses" pages={['warehouses']} onNavigate={() => setShown(null)}>
      {current ? (
        <DetailView
          w={current}
          store={store}
          tab={tab}
          onTabChange={setTab}
          handlers={{
            move: () => moveFrom(current.id),
            count: () => count(current),
            edit: notBuilt,
            makeMain: async () => {
              await store.makeMain(current.id);
              notify(t('wh.madeMain', { name: current.name }), 'success');
            },
            archive: () => archive(current),
          }}
          onConfirm={confirmMove}
          onBack={() => setShown(null)}
        />
      ) : (
        <ListView rows={rows} actions={actions} onMove={() => moveFrom()} onAdd={() => setAdding(true)} />
      )}
      <TransferDialog
        key={`move-${transfer.n}`}
        open={transfer.open}
        onOpenChange={({ open: o }) => setTransfer((d) => ({ ...d, open: o }))}
        store={store}
        from={transfer.from}
      />
      <AddDialog
        open={adding}
        onOpenChange={({ open: o }) => setAdding(o)}
        list={store.warehouses}
        onSave={async (form) => {
          const made = await store.add(form);
          notify(t('wh.added', { name: made.name }), 'success');
          open(made.id);
        }}
      />
    </ShopFrame>
  );
}
