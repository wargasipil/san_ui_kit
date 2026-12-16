import { useState } from 'react';
import { type BatchRow, disposeBatch } from './batches';
import { applyCount, type Count, newCount, nextCountNo, runningCount, setCounted } from './count';
import { type Movement, startCounts, startMovements, startStocks, type StockCount, type Stocks } from './data';

// The example's stock, movements and stock counts, kept in memory. An app
// sends each change to its server; the short wait stands for that request,
// so the buttons show their spinner. A count's numbers save as they are
// typed (in an app, a request per line in the background).

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// signedIn is the person the example runs as (the account in the shell).
export const signedIn = 'Rina';

interface Start {
  stocks: Stocks;
  movements: Movement[];
  open: Count[];
}

// start makes the made-up state; countIn opens a count in a warehouse that
// has none running (the Warehouses example's Start stock count links here).
function start(countIn: string | null): Start {
  const stocks = startStocks();
  const open = [runningCount(stocks)];
  if (countIn && stocks[countIn] && !open.some((c) => c.warehouse === countIn)) {
    open.push(newCount(stocks, countIn, nextCountNo([...open, ...startCounts].map((c) => c.no)), signedIn));
  }
  return { stocks, movements: startMovements(stocks), open };
}

export function useStock(countIn: string | null = null) {
  const [first] = useState(() => start(countIn));
  const [stocks, setStocks] = useState<Stocks>(first.stocks);
  const [movements, setMovements] = useState<Movement[]>(first.movements);
  const [open, setOpen] = useState<Count[]>(first.open);
  const [done, setDone] = useState<StockCount[]>(startCounts);

  const countOf = (warehouse: string | null) => open.find((c) => c.warehouse === warehouse);
  const change = (warehouse: string, f: (c: Count) => Count) =>
    setOpen((all) => all.map((c) => (c.warehouse === warehouse ? f(c) : c)));

  // dispose destroys an expired batch: it leaves the stock, a movement says so.
  const dispose = async (row: BatchRow) => {
    await wait(600);
    const { stocks: next, movement } = disposeBatch(stocks, row);
    setStocks(next);
    setMovements((m) => [movement, ...m]);
  };

  // count writes the number counted on one line of a warehouse's count.
  const count = (warehouse: string, key: string, counted: number | null) =>
    change(warehouse, (c) => setCounted(c, key, counted));

  // begin starts a count in a warehouse, or goes on with the one open there.
  const begin = async (warehouse: string): Promise<Count> => {
    const have = countOf(warehouse);
    if (have) {
      change(warehouse, (c) => ({ ...c, status: 'running' }));
      return { ...have, status: 'running' };
    }
    await wait(500);
    const made = newCount(stocks, warehouse, nextCountNo([...open, ...done].map((c) => c.no)), signedIn);
    setOpen((all) => [...all, made]);
    return made;
  };

  const pause = async (warehouse: string) => {
    await wait(400);
    change(warehouse, (c) => ({ ...c, status: 'paused' }));
  };

  // finish adjusts the stock to the count and closes it.
  const finish = async (warehouse: string): Promise<StockCount> => {
    await wait(800);
    const c = countOf(warehouse);
    if (!c) throw new Error(`no count in ${warehouse}`);
    const { stocks: next, movements: made, record } = applyCount(stocks, c);
    setStocks(next);
    setMovements((m) => [...made, ...m]);
    setOpen((all) => all.filter((x) => x.no !== c.no));
    setDone((all) => [record, ...all]);
    return record;
  };

  return { stocks, movements, open, done, countOf, dispose, count, begin, pause, finish };
}

export type StockStore = ReturnType<typeof useStock>;
