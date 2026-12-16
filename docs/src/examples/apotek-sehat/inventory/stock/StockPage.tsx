import { confirm, notify, useT } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import { ShopFrame } from '../../shared/ShopFrame';
import type { BatchFilter, BatchRow } from './batches';
import type { Count } from './count';
import { exampleParam, medicineOf, type StockPage as Page } from './data';
import { dateText, number, qtyText, warehouseName } from './format';
import type { StkKey } from './messages';
import { type MovementFilter, noMovementFilter, type Period } from './movementFilter';
import type { BatchActions } from './parts/BatchActions';
import { BatchesView } from './parts/BatchesView';
import { CountSheet } from './parts/CountSheet';
import { CountsList } from './parts/CountsList';
import { FinishDialog } from './parts/FinishDialog';
import { MovementsView } from './parts/MovementsView';
import { useStock } from './useStock';

const pages: readonly Page[] = ['batches', 'counts', 'movements'];

// The work on the stock in one example, three pages under Inventory:
//   - Batches (guidelines section 6, rule 1): every batch of every warehouse
//     with its expiry, the chips of what needs action, Dispose of as the fast
//     button of an expired batch (it asks first);
//   - Stock counts: the counts per warehouse, and a count's sheet: progress,
//     a scan box, the number counted per line with its difference as it is
//     typed, Pause and Finish (a summary, then the stock is adjusted);
//   - Stock movements: every movement in and out with its document.
// The link that opens it may name the page, a warehouse and a medicine
// (?page=counts&warehouse=depan); an app has a route per page.
export default function StockPage() {
  const i18n = useT<StkKey>();
  const { t, lang } = i18n;
  const [start] = useState(() => {
    const p = exampleParam('page') as Page | null;
    const page = p && pages.includes(p) ? p : 'batches';
    return { page, warehouse: exampleParam('warehouse'), sku: exampleParam('sku') };
  });
  const store = useStock(start.page === 'counts' ? start.warehouse : null);
  const [page, setPage] = useState<Page>(start.page);
  const [batchFilter, setBatchFilter] = useState<BatchFilter>({ warehouse: start.warehouse, sku: start.sku });
  const [movFilter, setMovFilter] = useState<MovementFilter>({ ...noMovementFilter, warehouse: start.warehouse, sku: start.sku });
  const [period, setPeriod] = useState<Period>(start.warehouse || start.sku ? 'week' : 'today');
  const [shown, setShown] = useState<string | null>(start.page === 'counts' ? start.warehouse : null);
  const [finishing, setFinishing] = useState<Count | null>(null);
  const count = store.countOf(shown);

  const actions: BatchActions = {
    dispose: async (r: BatchRow) => {
      const qty = qtyText(i18n, r.qty, r.sku);
      const ok = await confirm({
        title: t('stk.bat.disposeTitle', { no: r.no }),
        description: t('stk.bat.disposeText', {
          qty,
          name: medicineOf(r.sku).name,
          warehouse: warehouseName(r.warehouse),
          date: dateText(r.expiry, lang),
        }),
        confirmLabel: t('stk.bat.dispose'),
        destructive: true,
        onConfirm: () => store.dispose(r),
      });
      if (ok) notify(t('stk.bat.disposed', { no: r.no }), 'success', t('stk.bat.disposedHint', { qty }));
    },
    movements: (r: BatchRow) => {
      setMovFilter({ ...noMovementFilter, batch: r.no });
      setPeriod('all');
      setPage('movements');
    },
  };

  const open = async (warehouse: string) => {
    const had = store.countOf(warehouse);
    const c = await store.begin(warehouse);
    if (!had) notify(t('stk.cnt.started', { no: c.no }), 'success');
    setShown(warehouse);
  };

  return (
    <ShopFrame
      page={page}
      pages={pages}
      onNavigate={(p) => {
        setPage(p as Page);
        setShown(null);
      }}
    >
      {page === 'batches' && (
        <BatchesView stocks={store.stocks} actions={actions} filter={batchFilter} onFilter={setBatchFilter} />
      )}
      {page === 'movements' && (
        <MovementsView
          movements={store.movements}
          period={period}
          onPeriod={setPeriod}
          filter={movFilter}
          onFilter={setMovFilter}
        />
      )}
      {page === 'counts' &&
        (count ? (
          <CountSheet
            key={count.no}
            count={count}
            onCount={(key, n) => store.count(count.warehouse, key, n)}
            onPause={async () => {
              await store.pause(count.warehouse);
              notify(t('stk.cnt.pausedToast', { no: count.no }), 'info', t('stk.cnt.pausedHint'));
              setShown(null);
            }}
            onFinish={() => setFinishing(count)}
            onBack={() => setShown(null)}
          />
        ) : (
          <CountsList open={store.open} done={store.done} onOpen={open} />
        ))}
      <FinishDialog
        count={finishing ? (store.countOf(finishing.warehouse) ?? null) : null}
        onClose={() => setFinishing(null)}
        onFinish={async (c) => {
          const record = await store.finish(c.warehouse);
          notify(t('stk.fin.done', { no: record.no }), 'success', t('stk.fin.doneHint', { n: number(record.differences, lang) }));
          setFinishing(null);
          setShown(null);
        }}
      />
    </ShopFrame>
  );
}
