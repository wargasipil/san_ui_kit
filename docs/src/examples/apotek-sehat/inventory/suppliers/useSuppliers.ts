import type { Ymd } from '@wargasipil/san-ui-kit';
import { useMemo, useState } from 'react';
import {
  type PurchaseOrder,
  startOrders,
  startPaid,
  startPayments,
  startSuppliers,
  type Supplier,
  type SupPayment,
  type SupStatus,
  today,
} from './data';
import { nextCode, type SupForm, supplierOf } from './form';
import { billsOf } from './ledger';
import { type Allocation, applyPayments } from './pay';

// The example's suppliers, POs and payments, kept in memory (the POs and
// the payments start from the shared buying data). An app sends
// each change to its server; the short wait stands for that request, so Save
// shows its spinner and locks the form.

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// signedIn is the person the example runs as (the account in the shell).
export const signedIn = 'Rina';

export function useSuppliers() {
  const [list, setList] = useState<Supplier[]>(startSuppliers);
  const [orders] = useState<readonly PurchaseOrder[]>(startOrders);
  const [paid, setPaid] = useState<Record<string, number>>(startPaid);
  const [payments, setPayments] = useState<SupPayment[]>(startPayments);
  const bills = useMemo(() => billsOf(orders, list, paid), [orders, list, paid]);

  // add saves a new supplier; an empty code gets the next PEM number.
  const add = async (form: SupForm): Promise<Supplier> => {
    await wait(700);
    const code = form.code === '' ? nextCode(list) : form.code.toUpperCase();
    const made: Supplier = { ...supplierOf(form, code), status: 'active', added: today, addedBy: signedIn };
    setList((all) => [...all, made]);
    return made;
  };

  // update saves an edit; the code may change, so it returns the new one.
  const update = async (code: string, form: SupForm): Promise<Supplier> => {
    await wait(700);
    const old = list.find((s) => s.code === code);
    if (!old) throw new Error(`no supplier ${code}`);
    const changed = { ...old, ...supplierOf(form, form.code === '' ? old.code : form.code.toUpperCase()) };
    setList((all) => all.map((s) => (s.code === code ? changed : s)));
    return changed;
  };

  const setStatus = async (codes: readonly string[], status: SupStatus) => {
    await wait(500);
    setList((all) => all.map((s) => (codes.includes(s.code) ? { ...s, status } : s)));
  };

  // pay records a payment, already spread over the bills, from an account
  // on a day; each bill's part joins the payments list.
  const pay = async (parts: readonly Allocation[], account: string, day: Ymd) => {
    await wait(700);
    setPaid((p) => applyPayments(p, parts));
    const supplierOf = (po: string) => orders.find((o) => o.no === po)?.supplier ?? '';
    setPayments((all) => [...parts.map((a) => ({ po: a.po, supplier: supplierOf(a.po), day, amount: a.amount, account })), ...all]);
  };

  // today is the example's clock; an app uses the real one.
  return { today, list, orders, bills, payments, add, update, setStatus, pay };
}

export type SupplierStore = ReturnType<typeof useSuppliers>;
