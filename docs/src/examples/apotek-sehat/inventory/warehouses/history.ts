import type { Ymd } from '@wargasipil/san-ui-kit';
import { catalog } from './data';
import type { MovedLine } from './transfer';

// The warehouses' moves between warehouses (Pindah stok), made up for the
// example; moves made in the dialog are added in memory. The stock
// movements (Mutasi) and the stock counts (Opname) are shared with the stock
// example (apotek-sehat/shared/stock).

export { type Movement, type MovementKind, sortMovements, startMovements } from '../../shared/stock/movements';
export { startCounts, type StockCount } from '../../shared/stock/counts';

export type MoveStatus = 'done' | 'requested';

export interface Move {
  no: string;
  date: Ymd;
  from: string;
  to: string;
  lines: MovedLine[];
  status: MoveStatus;
  by: string;
}

const line = (sku: string, qty: number): MovedLine => ({ sku, qty, picks: [] });

export const startMoves: Move[] = [
  {
    no: 'PS-2612-014',
    date: { year: 2026, month: 12, day: 13 },
    from: 'bekasi',
    to: 'depan',
    lines: [line('PCT-500', 20)],
    status: 'requested',
    by: 'Rina',
  },
  {
    no: 'PS-2612-013',
    date: { year: 2026, month: 12, day: 10 },
    from: 'belakang',
    to: 'depan',
    lines: [line('PCT-500', 100), line(catalog[10].sku, 24), line(catalog[30].sku, 12)],
    status: 'done',
    by: 'Dodi',
  },
  {
    no: 'PS-2612-012',
    date: { year: 2026, month: 12, day: 4 },
    from: 'belakang',
    to: 'bekasi',
    lines: [line('PCT-500', 60)],
    status: 'done',
    by: 'Dodi',
  },
];

// nextMoveNo is the next PS number of this month.
export function nextMoveNo(moves: readonly Move[]): string {
  const top = moves.reduce((n, m) => Math.max(n, Number(m.no.slice(-3)) || 0), 0);
  return `PS-2612-${String(top + 1).padStart(3, '0')}`;
}

// movesOf: the moves into and out of a warehouse, the newest first.
export const movesOf = (moves: readonly Move[], warehouse: string) =>
  moves.filter((m) => m.from === warehouse || m.to === warehouse);
