import { useMemo, useState } from 'react';
import {
  type Customer,
  type CustStatus,
  type Prescription,
  type Receipt,
  startCustomers,
  startPaid,
  startPrescriptions,
  startReceipts,
  today,
} from './data';
import { type CustForm, customerOf, nextId } from './form';
import { receivablesOf } from './ledger';
import { type Allocation, applyPayments } from './receive';

// The example's customers, receipts, prescriptions and payments, kept in
// memory. An app sends each change to its server; the short wait stands for
// that request, so Save shows its spinner and locks the form.

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// signedIn is the person the example runs as (the account in the shell).
export const signedIn = 'Rina';

export function useCustomers() {
  const [list, setList] = useState<Customer[]>(startCustomers);
  const [receipts] = useState<readonly Receipt[]>(startReceipts);
  const [prescriptions] = useState<readonly Prescription[]>(startPrescriptions);
  const [paid, setPaid] = useState<Record<string, number>>(startPaid);
  const receivables = useMemo(() => receivablesOf(receipts, paid), [receipts, paid]);

  const add = async (form: CustForm): Promise<Customer> => {
    await wait(700);
    const made: Customer = {
      ...customerOf(form),
      id: nextId(list),
      status: 'active',
      added: today,
      addedBy: signedIn,
      routine: [],
      returnDays: null,
    };
    setList((all) => [...all, made]);
    return made;
  };

  const update = async (id: string, form: CustForm): Promise<Customer> => {
    await wait(700);
    const old = list.find((c) => c.id === id);
    if (!old) throw new Error(`no customer ${id}`);
    const changed = { ...old, ...customerOf(form) };
    setList((all) => all.map((c) => (c.id === id ? changed : c)));
    return changed;
  };

  const setStatus = async (ids: readonly string[], status: CustStatus) => {
    await wait(500);
    setList((all) => all.map((c) => (ids.includes(c.id) ? { ...c, status } : c)));
  };

  // receive records a payment, already spread over the credit receipts.
  const receive = async (payments: readonly Allocation[]) => {
    await wait(700);
    setPaid((p) => applyPayments(p, payments));
  };

  // today is the example's clock; an app uses the real one.
  return { today, list, receipts, prescriptions, receivables, add, update, setStatus, receive };
}

export type CustomerStore = ReturnType<typeof useCustomers>;
