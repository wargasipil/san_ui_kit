import { addDays, type Hm, notify, useT } from '@wargasipil/san-ui-kit';
import { useMemo, useState } from 'react';
import {
  addLine,
  allergyHits,
  type CartLine,
  finishProblem,
  itemCount,
  needsRx,
  type PayKind,
  setQty,
  subtotal,
} from './cart';
import { cashier, customerOf, medicineOf, now, today, warehouse } from './data';
import { type Rx, rxStatus } from './prescriptions';
import { type Sale, soldLines } from './sales';
import type { SellKey } from './textsEn';

// useCashier holds one sale at the cashier: the cart, the customer, the
// attached prescription, the payment, and the finished sale shown in the
// result window. An app sends the finished sale to its server.

export interface CashierStart {
  lines?: CartLine[];
  customer?: string | null;
  rx?: string | null;
}

export type PayMode = 'cash' | 'other' | 'credit';
export type Method = 'qris' | 'debit' | 'wallet';

export interface CashierOptions {
  start?: CashierStart;
  prescriptions: readonly Rx[];
  // nextNo gives the number of the next sale.
  nextNo(): string;
  onDone?(sale: Sale): void;
}

const later = (by: number): Hm => {
  const m = now.hour * 60 + now.minute + by;
  return { hour: Math.floor(m / 60) % 24, minute: m % 60 };
};

export function useCashier({ start, prescriptions, nextNo, onDone }: CashierOptions) {
  const { t } = useT<SellKey>();
  const [lines, setLines] = useState<CartLine[]>(start?.lines ?? []);
  const [customer, setCustomer] = useState<string | null>(start?.customer ?? null);
  const [rx, setRx] = useState<string | null>(start?.rx ?? null);
  const [pay, setPay] = useState<PayMode>('cash');
  const [method, setMethod] = useState<Method>('qris');
  const [paid, setPaid] = useState<number | null>(null);
  const [done, setDone] = useState<Sale | null>(null);
  const [made, setMade] = useState(0);

  const who = customerOf(customer);
  const total = subtotal(lines);
  const attached = prescriptions.find((p) => p.no === rx);
  const payKind: PayKind = pay === 'cash' ? 'cash' : pay === 'credit' ? 'credit' : method;
  const problem = finishProblem(lines, payKind, paid, rx);
  const derived = useMemo(
    () => ({ items: itemCount(lines), rxLines: needsRx(lines), hits: allergyHits(lines, who) }),
    [lines, who],
  );

  const add = (sku: string) => {
    const m = medicineOf(sku);
    const inCart = lines.find((l) => l.sku === sku)?.qty ?? 0;
    if (inCart + 1 > m.stock) {
      notify(t('sell.lowStock', { n: m.stock, unit: t(`sell.unit.${m.unit}`) }), 'warning');
      return;
    }
    setLines((l) => addLine(l, sku));
  };
  const changeQty = (sku: string, qty: number) => setLines((l) => setQty(l, sku, Math.min(qty, medicineOf(sku).stock)));

  const pickCustomer = (id: string | null) => {
    setCustomer(id);
    if (attached && attached.patient !== id) setRx(null);
    if (id === null && pay === 'credit') setPay('cash');
  };
  const attach = (no: string) => {
    const r = prescriptions.find((p) => p.no === no);
    if (!r) return;
    setRx(no);
    setCustomer(r.patient);
    notify(t('sell.rxDone', { no }), 'success');
  };
  const activeRx = prescriptions.filter((p) => rxStatus(p) === 'active' && (!customer || p.patient === customer));

  const finish = () => {
    if (problem) {
      const first = derived.rxLines[0];
      const hint = problem === 'rx' && first ? t('sell.problem.rxHint', { name: medicineOf(first.sku).name }) : undefined;
      notify(t(`sell.problem.${problem}`), 'warning', hint);
      return;
    }
    const sale: Sale = {
      no: nextNo(),
      date: today,
      time: later(made + 1),
      cashier: cashier.name,
      warehouse,
      customer,
      lines: soldLines(lines),
      pay: payKind,
      paid: pay === 'cash' ? (paid ?? 0) : pay === 'credit' ? 0 : total,
      status: pay === 'credit' ? 'unpaid' : 'done',
      rx,
      due: pay === 'credit' ? addDays(today, who?.termDays ?? 30) : undefined,
    };
    setMade((n) => n + 1);
    setDone(sale);
    onDone?.(sale);
  };

  const newSale = () => {
    setLines([]);
    setCustomer(null);
    setRx(null);
    setPay('cash');
    setPaid(null);
    setDone(null);
  };

  return {
    lines,
    customer: who,
    rx: attached ?? null,
    pay,
    method,
    paid,
    total,
    problem,
    done,
    activeRx,
    ...derived,
    add,
    changeQty,
    pickCustomer,
    attach,
    detach: () => setRx(null),
    setPay,
    setMethod,
    setPaid,
    finish,
    newSale,
  };
}

export type CashierState = ReturnType<typeof useCashier>;
