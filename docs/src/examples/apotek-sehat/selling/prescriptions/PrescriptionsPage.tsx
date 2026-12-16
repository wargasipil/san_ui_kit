import { confirm, notify, useT } from '@wargasipil/san-ui-kit';
import { useMemo, useState } from 'react';
import { exampleParam } from '../../shared/links';
import { ShopFrame } from '../../shared/ShopFrame';
import { Cashier } from '../../shared/selling/parts/Cashier';
import type { RxQuick } from './filter';
import type { RxPageKey } from './messages';
import { DetailView } from './parts/DetailView';
import { FormView } from './parts/FormView';
import { ListView } from './parts/ListView';
import type { RxActions } from './parts/RxRowActions';
import { remaining, type Rx, saleNo, startSales, takings, today } from './selling';
import { usePrescriptions } from './usePrescriptions';

const day = takings(startSales().filter((s) => s.date.day === today.day));

type View = { kind: 'list' } | { kind: 'rx'; no: string } | { kind: 'new' } | { kind: 'fill'; no: string; back: View };

// The shop's prescriptions in one example (Prescriptions):
//   - the list (guidelines section 6, rule 1): the quick status chips with
//     Active first (QuickFilter), how much of each was given, and the fast
//     Fill on active ones;
//   - New prescription: a big form on its own page (FormPage) whose save bar
//     has Save as its secondary action and the solid "Save & fill at
//     cashier";
//   - a prescription's page: a document (DetailPage.Document);
//   - Fill opens the full-screen cashier with what is left to give and the
//     prescription attached; the finished sale counts as given.
export default function PrescriptionsPage() {
  const { t } = useT<RxPageKey>();
  const store = usePrescriptions();
  const [view, setView] = useState<View>(() => {
    const no = exampleParam('no');
    if (exampleParam('new')) return { kind: 'new' };
    return no ? { kind: 'rx', no } : { kind: 'list' };
  });
  const [quick, setQuick] = useState<RxQuick>('active');
  const [sold, setSold] = useState(0);

  const cancel = async (r: Rx) => {
    const ok = await confirm({
      title: t('rx.cancelTitle', { no: r.no }),
      description: t('rx.cancelText'),
      confirmLabel: t('rx.cancel'),
      destructive: true,
      onConfirm: () => store.cancel(r.no),
    });
    if (ok) notify(t('rx.cancelled', { no: r.no }), 'success');
  };

  const actions = useMemo<RxActions>(
    () => ({
      open: (r) => setView({ kind: 'rx', no: r.no }),
      fill: (r) => setView({ kind: 'fill', no: r.no, back: { kind: 'list' } }),
      cancel: (r) => void cancel(r),
    }),
    [t],
  );

  if (view.kind === 'fill') {
    const rx = store.byNo(view.no);
    return (
      <Cashier
        start={rx ? { lines: remaining(rx), customer: rx.patient, rx: rx.no } : {}}
        prescriptions={store.list}
        today={{ total: day.total, count: day.count + sold }}
        nextNo={() => saleNo(195 + sold)}
        onDone={(sale) => {
          setSold((n) => n + 1);
          if (sale.rx) store.filled(sale.rx, sale.no, sale.lines);
        }}
        onExit={() => setView(view.back)}
      />
    );
  }

  const current = view.kind === 'rx' ? store.byNo(view.no) : undefined;
  return (
    <ShopFrame page="prescriptions" pages={['prescriptions']} onNavigate={() => setView({ kind: 'list' })}>
      {view.kind === 'new' ? (
        <FormView
          onCancel={() => setView({ kind: 'list' })}
          onSave={async (make, fill) => {
            const rx = await store.add(make);
            notify(t('rx.saved', { no: rx.no }), 'success');
            setView(fill ? { kind: 'fill', no: rx.no, back: { kind: 'rx', no: rx.no } } : { kind: 'rx', no: rx.no });
          }}
        />
      ) : current ? (
        <DetailView
          rx={current}
          onFill={() => setView({ kind: 'fill', no: current.no, back: { kind: 'rx', no: current.no } })}
          onCancel={() => void cancel(current)}
          onBack={() => setView({ kind: 'list' })}
        />
      ) : (
        <ListView list={store.list} actions={actions} quick={quick} onQuick={setQuick} onAdd={() => setView({ kind: 'new' })} />
      )}
    </ShopFrame>
  );
}
