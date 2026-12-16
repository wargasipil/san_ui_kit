import type { Ymd } from '@wargasipil/san-ui-kit';
import { useCallback, useMemo, useState } from 'react';
import { type Account, nowAt, startAccounts, startTxns, today, type Txn } from './data';
import { balanceOf } from './ledger';

// The example's accounts and movements, kept in memory. An app sends each
// change to its server; the short wait stands for that request, so Save
// shows its spinner and locks the form.

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
let made = 0;
const withIds = (txns: readonly Omit<Txn, 'id'>[]): Txn[] => txns.map((t) => ({ ...t, id: `n${String(++made).padStart(4, '0')}` }));

export interface Check {
  date: Ymd;
  difference: number;
  // add are movements written down with the check (a fee the bank charged).
  add?: readonly Omit<Txn, 'id'>[];
}

export function useCashBank() {
  const [accounts, setAccounts] = useState<readonly Account[]>(startAccounts);
  const [txns, setTxns] = useState<readonly Txn[]>(startTxns);

  const byId = useCallback((id: string) => accounts.find((a) => a.id === id), [accounts]);
  const balance = useCallback(
    (id: string) => {
      const a = accounts.find((x) => x.id === id);
      return a ? balanceOf(a, txns) : 0;
    },
    [accounts, txns],
  );

  // add books new movements (a transfer, a recorded transaction).
  const add = async (rows: readonly Omit<Txn, 'id'>[]) => {
    await wait(700);
    setTxns((all) => [...all, ...withIds(rows)]);
  };

  const remove = async (id: string) => {
    await wait(400);
    setTxns((all) => all.filter((t) => t.id !== id));
  };

  // check saves a reconciliation or a cash count, with the movements it adds.
  const check = async (account: string, { date, difference, add: rows = [] }: Check) => {
    await wait(700);
    if (rows.length > 0) setTxns((all) => [...all, ...withIds(rows)]);
    setAccounts((all) => all.map((a) => (a.id === account ? { ...a, checked: { date, difference } } : a)));
  };

  const archive = async (id: string) => {
    await wait(500);
    setAccounts((all) => all.map((a) => (a.id === id ? { ...a, status: 'archived' } : a)));
  };

  const active = useMemo(() => accounts.filter((a) => a.status === 'active'), [accounts]);

  // today and nowAt are the example's clock; an app uses the real one.
  return { today, nowAt, accounts, active, txns, byId, balance, add, remove, check, archive };
}

export type CashStore = ReturnType<typeof useCashBank>;
