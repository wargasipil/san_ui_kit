import { notify, useT } from '@wargasipil/san-ui-kit';
import { useMemo, useState } from 'react';
import { exampleParam } from '../../shared/links';
import { ShopFrame } from '../../shared/ShopFrame';
import { Cashier } from '../../shared/selling/parts/Cashier';
import { type CashierStart } from '../../shared/selling/useCashier';
import { noFilter, type OrderFilter, type Period, type Quick } from './filter';
import type { OrdersKey } from './messages';
import { DetailView } from './parts/DetailView';
import { ListView } from './parts/ListView';
import { PayDialog } from './parts/PayDialog';
import { RefundDialog } from './parts/RefundDialog';
import type { SaleActions } from './parts/RowMenu';
import { customerOf, money, type Sale, saleTotal, startPrescriptions, takings, today } from './selling';
import { useOrders } from './useOrders';

const prescriptions = startPrescriptions();

// The shop's sales in one example (Orders):
//   - the list (guidelines section 6, rule 1): today's tiles, the period,
//     the quick status chips with their counts (QuickFilter) and the fast
//     Receipt on finished sales;
//   - a sale's page: a document (Detail pages rule 2) built from
//     DetailPage.Document and DetailPage.Card;
//   - Refund (reason and restock) and Record payment for credit sales;
//   - Open cashier and Copy to cashier open the full-screen cashier (the
//     Cashier example's component); its finished sales join the list.
export default function OrdersPage() {
  const { t, lang } = useT<OrdersKey>();
  const store = useOrders();
  const [shown, setShown] = useState<string | null>(() => exampleParam('no'));
  const [period, setPeriod] = useState<Period>('today');
  const [quick, setQuick] = useState<Quick>('all');
  const [filter, setFilter] = useState<OrderFilter>(noFilter);
  const [refunding, setRefunding] = useState<Sale | null>(null);
  const [paying, setPaying] = useState<Sale | null>(null);
  const [cashier, setCashier] = useState<{ start: CashierStart; replaces?: string } | null>(null);
  const current = store.byNo(shown);

  const actions = useMemo<SaleActions>(
    () => ({
      open: (s) => setShown(s.no),
      print: (s) => notify(t('sell.printed', { no: s.no }), 'success'),
      sendWa: (s) => {
        const phone = customerOf(s.customer)?.phone;
        if (phone) notify(t('sell.waSent', { no: s.no, phone }), 'success');
        else notify(t('sell.waNoPhone'), 'warning', t('sell.waNoPhoneHint'));
      },
      duplicate: (s) =>
        setCashier({
          start: { lines: s.lines.map((l) => ({ sku: l.sku, qty: l.qty })), customer: s.customer },
          replaces: s.status === 'draft' ? s.no : undefined,
        }),
      receive: (s) => setPaying(s),
      refund: (s) => setRefunding(s),
    }),
    [t],
  );

  if (cashier) {
    const day = takings(store.sales.filter((s) => s.date.day === today.day && s.date.month === today.month));
    return (
      <Cashier
        start={cashier.start}
        prescriptions={prescriptions}
        today={day}
        nextNo={store.nextNo}
        onDone={(sale) => store.add(sale, cashier.replaces)}
        onExit={() => setCashier(null)}
      />
    );
  }

  return (
    <ShopFrame
      page="orders"
      pages={['orders', 'pos']}
      onNavigate={(page) => (page === 'pos' ? setCashier({ start: {} }) : setShown(null))}
    >
      {current ? (
        <DetailView
          s={current}
          rx={prescriptions.find((r) => r.no === current.rx)}
          actions={actions}
          onBack={() => setShown(null)}
        />
      ) : (
        <ListView
          sales={store.sales}
          actions={actions}
          period={period}
          onPeriod={setPeriod}
          quick={quick}
          onQuick={setQuick}
          filter={filter}
          onFilter={setFilter}
          onOpenPos={() => setCashier({ start: {} })}
        />
      )}
      <RefundDialog
        sale={refunding}
        onClose={() => setRefunding(null)}
        onRefund={async (s, reason, restock) => {
          await store.refund(s.no, reason, restock);
          notify(t('ord.refundDone', { no: s.no }), 'success');
        }}
      />
      <PayDialog
        sale={paying}
        onClose={() => setPaying(null)}
        onPay={async (s, amount) => {
          await store.receive(s.no, amount);
          notify(t('ord.payDone', { amount: money(Math.min(amount, saleTotal(s)), lang) }), 'success');
        }}
      />
    </ShopFrame>
  );
}
