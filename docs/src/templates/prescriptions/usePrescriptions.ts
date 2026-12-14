import { useCallback, useState } from 'react';
import { fill, type Rx, startPrescriptions } from './selling';

// The example's prescriptions, kept in memory. An app sends each change to
// its server; the short wait stands for that request.

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export function usePrescriptions() {
  const [list, setList] = useState<Rx[]>(startPrescriptions);
  const [last, setLast] = useState(412);
  const byNo = useCallback((no: string | null) => list.find((r) => r.no === no), [list]);

  // add saves a new prescription on top and returns it.
  const add = async (make: (n: number) => Rx): Promise<Rx> => {
    await wait(700);
    const rx = make(last + 1);
    setLast((n) => n + 1);
    setList((all) => [rx, ...all]);
    return rx;
  };

  const cancel = async (no: string) => {
    await wait(500);
    setList((all) => all.map((r) => (r.no === no ? { ...r, cancelled: true } : r)));
  };

  // filled records a sale made at the cashier with this prescription.
  const filled = (no: string, sale: string, lines: readonly { sku: string; qty: number }[]) =>
    setList((all) => all.map((r) => (r.no === no ? fill(r, sale, lines) : r)));

  return { list, byNo, add, cancel, filled };
}

export type RxStore = ReturnType<typeof usePrescriptions>;
