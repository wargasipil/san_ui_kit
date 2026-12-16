import { addDays, compareYmd, type Ymd } from '@wargasipil/san-ui-kit';
import { type Stocks, today } from './data';
import { expiryOf } from './expiry';

// The stock movements (Mutasi stok): every time stock of a batch comes in or
// goes out of a warehouse, with the document behind it and what is left of
// the batch after it. The last two weeks are made up here so that they end
// at the stock of data.ts; the examples add new ones in memory.

export type MovementKind = 'sale' | 'receipt' | 'moveIn' | 'moveOut' | 'count' | 'return' | 'disposal';
export const movementKinds: readonly MovementKind[] = ['sale', 'receipt', 'moveIn', 'moveOut', 'count', 'return', 'disposal'];

export interface Movement {
  id: string;
  warehouse: string;
  date: Ymd;
  time: string;
  sku: string;
  batch: string;
  kind: MovementKind;
  // qty is signed: + into the warehouse, - out of it.
  qty: number;
  // ref is the document: a sale (J-...), a purchase order (PO-...), a move
  // (PS-...), a stock count (OP-...); empty for a disposal.
  ref: string;
  // other is the other warehouse of a move.
  other?: string;
  // left is the batch's quantity in this warehouse after the movement.
  left: number;
}

// Event: days before today, time, kind, quantity, document, other warehouse.
type Event = [number, string, MovementKind, number, string, string?];

interface Track {
  warehouse: string;
  sku: string;
  batch: string;
  // events, the newest first.
  events: Event[];
}

// The batches the mockups show, with their history.
const fixed: Track[] = [
  {
    warehouse: 'depan',
    sku: 'PCT-500',
    batch: 'B2512-11',
    events: [
      [0, '19:20', 'sale', -3, 'J-2612-0194'],
      [0, '16:05', 'sale', -2, 'J-2612-0181'],
      [1, '18:40', 'return', 1, 'J-2612-0139'],
      [2, '11:15', 'sale', -4, 'J-2612-0101'],
      [6, '09:30', 'receipt', 48, 'PO-2612-007'],
    ],
  },
  {
    warehouse: 'depan',
    sku: 'AMX-500',
    batch: 'A2603-07',
    events: [
      [0, '17:45', 'sale', -2, 'J-2612-0187'],
      [0, '15:02', 'receipt', 30, 'PO-2612-009'],
      [1, '11:40', 'sale', -4, 'J-2612-0128'],
      [3, '14:20', 'sale', -2, 'J-2612-0079'],
    ],
  },
  { warehouse: 'depan', sku: 'PCT-500', batch: 'B2606-11', events: [[4, '10:20', 'moveIn', 100, 'PS-2612-013', 'belakang']] },
  { warehouse: 'depan', sku: 'CTM-004', batch: 'C2512-02', events: [[13, '09:30', 'count', -1, 'OP-2612-01']] },
  { warehouse: 'depan', sku: 'PVI-030', batch: 'B2510-03', events: [[13, '09:40', 'count', -1, 'OP-2612-01']] },
  // An expired batch disposed of last week: it is no longer in stock.
  { warehouse: 'depan', sku: 'CTM-004', batch: 'C2406-01', events: [[6, '16:30', 'disposal', -12, '']] },
  {
    warehouse: 'belakang',
    sku: 'PCT-500',
    batch: 'B2606-12',
    events: [
      [4, '10:20', 'moveOut', -100, 'PS-2612-013', 'depan'],
      [10, '14:00', 'moveOut', -60, 'PS-2612-012', 'bekasi'],
      [12, '09:00', 'receipt', 560, 'PO-2612-005'],
    ],
  },
  { warehouse: 'belakang', sku: 'AMX-500', batch: 'A2606-04', events: [[2, '11:00', 'receipt', 50, 'PO-2612-014']] },
  { warehouse: 'belakang', sku: 'OMP-020', batch: 'O2604-01', events: [[6, '10:00', 'receipt', 24, 'PO-2612-007']] },
  {
    warehouse: 'bekasi',
    sku: 'PCT-500',
    batch: 'B2605-01',
    events: [
      [0, '18:10', 'sale', -2, 'J-2612-0190'],
      [1, '12:00', 'sale', -3, 'J-2612-0125'],
      [10, '15:30', 'moveIn', 60, 'PS-2612-012', 'belakang'],
    ],
  },
  { warehouse: 'bekasi', sku: 'AMX-500', batch: 'A2602-05', events: [[0, '13:35', 'sale', -1, 'J-2612-0166']] },
];

const pad = (n: number) => String(n).padStart(2, '0');

// saleRef is a sale's number on a day: today's run from J-2612-0194 down,
// the days before from J-2612-0142 down (23 a day), as in the Orders example.
const saleRef = (days: number, k: number) =>
  `J-2612-${String(days === 0 ? 194 - (k % 52) : 142 - 23 * (days - 1) - (k % 23)).padStart(4, '0')}`;

const pos = ['PO-2612-007', 'PO-2612-009', 'PO-2612-014', 'PO-2612-016'];

// madeUpTracks gives each warehouse 40 more movements on its other batches
// that are not near their expiry: sales (none in the reserve room),
// receipts and returns, over the last week.
function madeUpTracks(stocks: Stocks): Track[] {
  const out: Track[] = [];
  for (const [warehouse, items] of Object.entries(stocks)) {
    const open = items.filter(
      (i) =>
        i.batches.length > 0 &&
        expiryOf(i.batches[0].expiry) === 'ok' &&
        !fixed.some((f) => f.sku === i.sku && f.warehouse === warehouse),
    );
    for (let k = 0; k < 40; k++) {
      const item = open[(k * 13 + 5) % open.length];
      const days = k % 7;
      const time = `${pad(8 + ((k * 5) % 11))}:${pad((k * 17) % 60)}`;
      const shape = k % 8;
      const reserve = warehouse === 'belakang';
      const kind: MovementKind = shape === 3 || reserve ? 'receipt' : shape === 7 ? 'return' : 'sale';
      const qty = kind === 'sale' ? -(1 + (k % 4)) : kind === 'return' ? 1 : 10 + (k % 3) * 10;
      const ref = kind === 'receipt' ? pos[k % pos.length] : saleRef(days, k);
      out.push({ warehouse, sku: item.sku, batch: item.batches[0].no, events: [[days, time, kind, qty, ref]] });
    }
  }
  return out;
}

// startMovements writes each track's history backwards from the batch's
// stock today (a batch no longer in stock ends at 0), the newest first.
export function startMovements(stocks: Stocks): Movement[] {
  const out: Movement[] = [];
  for (const track of [...fixed, ...madeUpTracks(stocks)]) {
    const item = stocks[track.warehouse]?.find((i) => i.sku === track.sku);
    let left = item?.batches.find((b) => b.no === track.batch)?.qty ?? 0;
    track.events.forEach(([days, time, kind, planned, ref, other], i) => {
      // A receipt cannot bring in more than is there after it.
      const qty = planned > 0 ? Math.min(planned, left) : planned;
      if (qty === 0) return;
      const id = `${track.warehouse}-${track.sku}-${track.batch}-${i}`;
      const date = addDays(today, -days);
      out.push({ id, warehouse: track.warehouse, date, time, sku: track.sku, batch: track.batch, kind, qty, ref, other, left });
      left -= qty;
    });
  }
  return sortMovements(out);
}

// sortMovements puts the newest first.
export const sortMovements = (list: Movement[]) =>
  list.sort((a, b) => compareYmd(b.date, a.date) || b.time.localeCompare(a.time) || a.id.localeCompare(b.id));
