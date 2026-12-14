import { addDays, type Hm, type Ymd } from '@wargasipil/san-ui-kit';
import { type CartLine, lineTotal, type PayKind } from './cart';
import { cashier, catalog, now, today, warehouse } from './data';

// The shop's sales (the Orders list): today's 52 and those of the six days
// before, made up from a fixed seed so every visit shows the same. A sale
// keeps its lines with the price it was sold at.

export type SaleStatus = 'done' | 'unpaid' | 'draft' | 'refunded';

export interface SaleLine extends CartLine {
  price: number;
}

export interface Sale {
  no: string;
  date: Ymd;
  time: Hm;
  cashier: string;
  warehouse: string;
  customer: string | null;
  lines: SaleLine[];
  pay: PayKind;
  // paid is what came in: cash handed over (change is given back), or the
  // amounts received so far on a credit sale.
  paid: number;
  status: SaleStatus;
  rx: string | null;
  // due is when a credit sale must be paid.
  due?: Ymd;
  refund?: { reason: string; restock: boolean };
}

export const saleTotal = (s: Pick<Sale, 'lines'>) => s.lines.reduce((t, l) => t + l.price * l.qty, 0);
export const saleItems = (s: Pick<Sale, 'lines'>) => s.lines.reduce((t, l) => t + l.qty, 0);
// counted: the sale is part of the day's takings (not a draft, not refunded).
export const counted = (s: Sale) => s.status === 'done' || s.status === 'unpaid';

// soldLines turns cart lines into a sale's lines at today's prices.
export const soldLines = (lines: readonly CartLine[]): SaleLine[] =>
  lines.map((l) => ({ ...l, price: lineTotal(l) / l.qty }));

// saleNo is a sale's number: J-<yymm>-<4 digits>.
export const saleNo = (n: number) => `J-2612-${String(n).padStart(4, '0')}`;

// The rows the Orders mockup shows.
const fixed: Omit<Sale, 'date' | 'cashier' | 'warehouse'>[] = [
  {
    no: saleNo(194),
    time: { hour: 19, minute: 20 },
    customer: 'P-001',
    lines: [
      { sku: 'PCT-500', qty: 3, price: 4500 },
      { sku: 'AMX-500', qty: 1, price: 25000 },
      { sku: 'VTC-500', qty: 2, price: 32000 },
    ],
    pay: 'cash',
    paid: 150000,
    status: 'done',
    rx: 'R-0412',
  },
  { no: saleNo(193), time: { hour: 19, minute: 2 }, customer: null, lines: [{ sku: 'VTC-500', qty: 1, price: 32000 }], pay: 'qris', paid: 32000, status: 'done', rx: null },
  { no: saleNo(192), time: { hour: 18, minute: 40 }, customer: null, lines: [{ sku: 'ORS-200', qty: 4, price: 2500 }, { sku: 'CTM-004', qty: 1, price: 2000 }], pay: 'cash', paid: 0, status: 'draft', rx: null },
  {
    no: saleNo(190),
    time: { hour: 18, minute: 10 },
    customer: 'P-004',
    lines: [{ sku: 'AML-005', qty: 20, price: 8200 }],
    pay: 'credit',
    paid: 0,
    status: 'unpaid',
    rx: null,
    due: addDays(today, 30),
  },
  {
    no: saleNo(185),
    time: { hour: 16, minute: 44 },
    customer: 'P-002',
    lines: [{ sku: 'PVI-030', qty: 1, price: 18500 }],
    pay: 'cash',
    paid: 20000,
    status: 'refunded',
    rx: null,
    refund: { reason: 'Kemasan rusak', restock: false },
  },
  {
    no: saleNo(171),
    time: { hour: 13, minute: 25 },
    customer: 'P-004',
    lines: [{ sku: 'MET-500', qty: 10, price: 7500 }, { sku: 'PCT-500', qty: 10, price: 4500 }],
    pay: 'credit',
    paid: 50000,
    status: 'unpaid',
    rx: null,
    due: addDays(today, 30),
  },
];

// A small seeded random generator (mulberry32), so the data never changes.
function seeded(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const open = catalog.filter((m) => !m.rx);
const payKinds: PayKind[] = ['cash', 'cash', 'cash', 'qris', 'qris', 'debit', 'wallet'];
const walkIns = [null, null, null, 'P-002', 'P-003', 'P-005', 'P-006'];

function madeUp(rand: () => number, no: number, date: Ymd, time: Hm): Sale {
  const n = 1 + Math.floor(rand() * 4);
  const lines: SaleLine[] = [];
  for (let i = 0; i < n; i++) {
    const m = open[Math.floor(rand() * open.length)];
    if (lines.some((l) => l.sku === m.sku)) continue;
    lines.push({ sku: m.sku, qty: 1 + Math.floor(rand() * 5), price: m.price });
  }
  const pay = payKinds[Math.floor(rand() * payKinds.length)];
  const total = saleTotal({ lines });
  const paid = pay === 'cash' ? Math.ceil(total / 5000) * 5000 : total;
  const customer = walkIns[Math.floor(rand() * walkIns.length)];
  return { no: saleNo(no), date, time, cashier: cashier.name, warehouse, customer, lines, pay, paid, status: 'done', rx: null };
}

// startSales: today's 52 sales (J-2612-0143 to 0194) and 23 a day for the
// six days before (from J-2612-0004), newest first.
export function startSales(): Sale[] {
  const rand = seeded(2612);
  const out: Sale[] = [];
  const fixedNos = new Set(fixed.map((f) => f.no));
  for (const f of fixed) out.push({ ...f, date: today, cashier: cashier.name, warehouse });
  for (let no = 194; no >= 143; no--) {
    if (fixedNos.has(saleNo(no))) continue;
    const minutes = 8 * 60 + 5 + Math.round(((no - 143) / 51) * (now.hour * 60 + now.minute - 8 * 60 - 30));
    out.push(madeUp(rand, no, today, { hour: Math.floor(minutes / 60), minute: minutes % 60 }));
  }
  let no = 142;
  for (let back = 1; back <= 6; back++) {
    const date = addDays(today, -back);
    for (let k = 0; k < 23; k++, no--) {
      const minutes = 21 * 60 - Math.round((k / 23) * 13 * 60);
      out.push(madeUp(rand, no, date, { hour: Math.floor(minutes / 60), minute: minutes % 60 }));
    }
  }
  return out.sort((a, b) => b.no.localeCompare(a.no));
}

// takings are the counted sales' total and their number.
export function takings(sales: readonly Sale[]): { total: number; count: number; items: number } {
  const c = sales.filter(counted);
  return { total: c.reduce((t, s) => t + saleTotal(s), 0), count: c.length, items: c.reduce((t, s) => t + saleItems(s), 0) };
}

// owed is what a credit sale still has to be paid.
export const owed = (s: Sale) => (s.status === 'unpaid' ? Math.max(0, saleTotal(s) - s.paid) : 0);

// change is the money given back on a cash sale.
export const changeOf = (s: Sale) => (s.pay === 'cash' && s.status !== 'draft' ? Math.max(0, s.paid - saleTotal(s)) : 0);
