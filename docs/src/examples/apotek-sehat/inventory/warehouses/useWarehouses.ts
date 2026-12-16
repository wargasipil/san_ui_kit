import { useCallback, useState } from 'react';
import { startStocks, startWarehouses, type Stocks, today, type Warehouse, type WarehouseKind } from './data';
import { type Move, type Movement, nextMoveNo, startCounts, startMovements, startMoves } from './history';
import { applyTransfer, checkTransfer, hasErrors, type TransferForm } from './transfer';

// The example's warehouses, stock and history, kept in memory. An app sends
// each change to its server; the short wait stands for that request, so the
// dialogs show their spinner and lock the form.

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// signedIn is the person the example runs as (the account in the shell).
export const signedIn = 'Rina';

export interface NewWarehouse {
  name: string;
  kind: WarehouseKind;
  address: string;
}

// idOf turns a name into an id: lower case, dashes between words.
export const idOf = (name: string) =>
  name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

export function useWarehouses() {
  const [warehouses, setWarehouses] = useState<Warehouse[]>(startWarehouses);
  const [stocks, setStocks] = useState<Stocks>(startStocks);
  const [movements, setMovements] = useState<Movement[]>(() => startMovements(stocks));
  const [moves, setMoves] = useState<Move[]>(startMoves);
  const counts = startCounts;

  const byId = useCallback((id: string | null) => warehouses.find((w) => w.id === id), [warehouses]);

  const add = async (form: NewWarehouse): Promise<Warehouse> => {
    await wait(700);
    let id = idOf(form.name) || 'gudang';
    while (warehouses.some((w) => w.id === id)) id += '-2';
    const made: Warehouse = { id, ...form, main: false, keeper: signedIn, added: today };
    setWarehouses((all) => [...all, made]);
    setStocks((s) => ({ ...s, [id]: [] }));
    return made;
  };

  // doMove moves the stock at once and writes a movement per batch on both
  // sides, with what is left of the batch there.
  const doMove = (form: TransferForm, no: string, all: Stocks) => {
    const from = form.from!;
    const to = form.to!;
    const { stocks: next, moved } = applyTransfer(all, from, to, form.lines);
    setStocks(next);
    const time = '15:10';
    const at = (w: string, other: string, sku: string, batch: string) => ({
      date: today,
      time,
      ref: no,
      warehouse: w,
      other,
      sku,
      batch,
      left: next[w].find((i) => i.sku === sku)?.batches.find((b) => b.no === batch)?.qty ?? 0,
    });
    setMovements((m) => [
      ...moved.flatMap((l, i): Movement[] =>
        l.picks.flatMap((p, j): Movement[] => [
          { ...at(from, to, l.sku, p.no), id: `${no}-out-${i}-${j}`, kind: 'moveOut', qty: -p.qty },
          { ...at(to, from, l.sku, p.no), id: `${no}-in-${i}-${j}`, kind: 'moveIn', qty: p.qty },
        ]),
      ),
      ...m,
    ]);
    return moved;
  };

  // move sends the dialog's form: 'now' moves the stock, 'request' saves a
  // request the other warehouse confirms later (nothing moves yet).
  const move = async (form: TransferForm, how: 'now' | 'request'): Promise<Move> => {
    await wait(700);
    const no = nextMoveNo(moves);
    const lines =
      how === 'now'
        ? doMove(form, no, stocks)
        : form.lines.map((l) => ({ sku: l.sku, qty: l.qty ?? 0, picks: [] }));
    const made: Move = {
      no,
      date: today,
      from: form.from!,
      to: form.to!,
      lines,
      status: how === 'now' ? 'done' : 'requested',
      by: signedIn,
    };
    setMoves((all) => [made, ...all]);
    return made;
  };

  // confirm carries out a request: the stock is checked again, since it may
  // have changed since the request was made.
  const confirm = async (no: string): Promise<Move> => {
    await wait(600);
    const m = moves.find((x) => x.no === no);
    if (!m) throw new Error(`no move ${no}`);
    const form: TransferForm = { from: m.from, to: m.to, lines: m.lines.map((l) => ({ sku: l.sku, qty: l.qty })) };
    if (hasErrors(checkTransfer(form, stocks))) throw new Error('stock');
    const lines = doMove(form, no, stocks);
    const done: Move = { ...m, lines, status: 'done', date: today };
    setMoves((all) => all.map((x) => (x.no === no ? done : x)));
    return done;
  };

  // makeMain moves "main" to this warehouse (one per shop).
  const makeMain = async (id: string) => {
    await wait(400);
    setWarehouses((all) => all.map((w) => ({ ...w, main: w.id === id })));
  };

  // archive takes an empty warehouse off the list.
  const archive = async (id: string) => {
    await wait(500);
    setWarehouses((all) => all.filter((w) => w.id !== id));
  };

  return { warehouses, stocks, movements, counts, moves, byId, add, move, confirm, makeMain, archive };
}

export type WarehouseStore = ReturnType<typeof useWarehouses>;
