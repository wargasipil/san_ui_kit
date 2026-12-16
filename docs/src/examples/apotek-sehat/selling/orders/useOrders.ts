import { useCallback, useState } from 'react';
import { type Sale, saleNo, saleTotal, startSales } from '../../shared/selling/sales';

// The example's sales, kept in memory. An app sends each change to its
// server; the short wait stands for that request, so the dialogs show their
// spinner and lock the form.

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function useOrders() {
  const [sales, setSales] = useState<Sale[]>(startSales);
  const [last, setLast] = useState(194);

  const byNo = useCallback((no: string | null) => sales.find((s) => s.no === no), [sales]);
  const change = (no: string, f: (s: Sale) => Sale) => setSales((all) => all.map((s) => (s.no === no ? f(s) : s)));

  // nextNo is the number the cashier gives its next sale.
  const nextNo = () => {
    const n = last + 1;
    setLast(n);
    return saleNo(n);
  };

  // add puts a sale made at the cashier on top of the list; a draft that
  // was continued is replaced by it.
  const add = (sale: Sale, replaces?: string) =>
    setSales((all) => [sale, ...all.filter((s) => s.no !== replaces)]);

  const refund = async (no: string, reason: string, restock: boolean) => {
    await wait(700);
    change(no, (s) => ({ ...s, status: 'refunded', refund: { reason, restock } }));
  };

  // receive records a payment on a credit sale; paid in full, it is done.
  const receive = async (no: string, amount: number) => {
    await wait(700);
    change(no, (s) => {
      const paid = s.paid + amount;
      return { ...s, paid, status: paid >= saleTotal(s) ? 'done' : 'unpaid' };
    });
  };

  return { sales, byNo, nextNo, add, refund, receive };
}

export type OrdersStore = ReturnType<typeof useOrders>;
