import { useCallback, useState } from 'react';
import { startBuyOrders } from '../../shared/buying/orderData';
import type { BuyOrder } from '../../shared/buying/orders';
import { signedIn } from './data';
import { type PoForm, makeOrder } from './form';
import { applyPayment, cancelOrder, nextNo, type PayForm, sendOrder } from './pay';
import { applyReceipt, type ReceiveForm } from './receive';

// The example's POs, kept in memory. An app sends each change to its
// server; the short wait stands for that request, so the buttons and dialogs
// show their spinner and lock the form.

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function usePurchases() {
  const [orders, setOrders] = useState<BuyOrder[]>(startBuyOrders);

  const byNo = useCallback((no: string | null) => orders.find((o) => o.no === no), [orders]);
  const change = (no: string, f: (o: BuyOrder) => BuyOrder) => setOrders((all) => all.map((o) => (o.no === no ? f(o) : o)));

  // save makes a PO from the form (a draft, or sent at once) and returns its
  // number; editing a draft keeps its number.
  const save = async (form: PoForm, send: boolean, replaces?: string): Promise<string> => {
    await wait(600);
    const old = orders.find((o) => o.no === replaces);
    const no = old?.no ?? nextNo(orders);
    const made = { ...makeOrder(form, no, old?.createdBy ?? signedIn, send), created: old?.created ?? form.day };
    setOrders((all) => (old ? all.map((o) => (o.no === no ? made : o)) : [made, ...all]));
    return no;
  };

  const send = async (no: string) => {
    await wait(600);
    change(no, (o) => sendOrder(o));
  };

  const receive = async (no: string, form: ReceiveForm) => {
    await wait(600);
    change(no, (o) => applyReceipt(o, form, signedIn));
  };

  const pay = async (no: string, form: PayForm) => {
    await wait(600);
    change(no, (o) => applyPayment(o, form, signedIn));
  };

  const cancel = async (no: string) => {
    await wait(600);
    change(no, cancelOrder);
  };

  return { orders, byNo, save, send, receive, pay, cancel };
}

export type PurchaseStore = ReturnType<typeof usePurchases>;
