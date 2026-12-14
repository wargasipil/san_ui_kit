import type { Ymd } from '@wargasipil/san-ui-kit';

// The made-up warehouses of the pharmacy "Apotek Sehat" and their stock: the
// shop floor (the main one), the reserve room behind it and a branch. The
// Warehouses and the stock (batches, counts, movements) examples share it.
// Every name, code and address is made up. The clock is fixed (14 December
// 2026, 19:20), so the expiry badges and the tests do not move.

export const today: Ymd = { year: 2026, month: 12, day: 14 };
export const now = '19:20';

export type WarehouseKind = 'store' | 'reserve';
export const warehouseKinds: readonly WarehouseKind[] = ['store', 'reserve'];

export interface Warehouse {
  id: string;
  name: string;
  kind: WarehouseKind;
  address: string;
  // main: the warehouse sales take stock from first (one per shop).
  main: boolean;
  keeper: string;
  added: Ymd;
}

export const startWarehouses: Warehouse[] = [
  {
    id: 'depan',
    name: 'Gudang depan',
    kind: 'store',
    address: 'Jl. Melati 12, Depok',
    main: true,
    keeper: 'Rina',
    added: { year: 2025, month: 3, day: 14 },
  },
  {
    id: 'belakang',
    name: 'Gudang belakang',
    kind: 'reserve',
    address: 'Jl. Melati 12A, Depok',
    main: false,
    keeper: 'Dodi',
    added: { year: 2025, month: 3, day: 14 },
  },
  {
    id: 'bekasi',
    name: 'Cabang Bekasi',
    kind: 'store',
    address: 'Jl. Cut Mutia 8, Bekasi Timur',
    main: false,
    keeper: 'Sari',
    added: { year: 2026, month: 2, day: 2 },
  },
];

export type Unit = 'strip' | 'box' | 'bottle' | 'tube';

export interface Medicine {
  sku: string;
  name: string;
  maker: string;
  unit: Unit;
  // cost is the buying price of one unit, for the stock's value.
  cost: number;
}

export interface Batch {
  no: string;
  expiry: Ymd;
  qty: number;
}

// StockItem is one medicine in one warehouse: its batches (the stock is
// their sum) and the minimum under which it counts as low.
export interface StockItem {
  sku: string;
  min: number;
  batches: Batch[];
}

const makers = ['Kimia Sehat Nusantara', 'Farma Nusantara', 'Medika Abadi', 'Sinar Bio Lab', 'Prima Husada'];

const named: Medicine[] = [
  { sku: 'PCT-500', name: 'Paracetamol 500 mg', maker: makers[0], unit: 'strip', cost: 2800 },
  { sku: 'AMX-500', name: 'Amoxicillin 500 mg', maker: makers[1], unit: 'strip', cost: 6500 },
  { sku: 'OMP-020', name: 'Omeprazole 20 mg', maker: makers[2], unit: 'box', cost: 18000 },
  { sku: 'CTM-004', name: 'CTM 4 mg', maker: makers[0], unit: 'strip', cost: 900 },
  { sku: 'PVI-030', name: 'Povidone iodine 30 ml', maker: makers[3], unit: 'bottle', cost: 14000 },
];

const bases: [string, string, Unit][] = [
  ['Cetirizine', 'CTZ', 'strip'],
  ['Loratadine', 'LRT', 'strip'],
  ['Metformin', 'MTF', 'strip'],
  ['Amlodipine', 'AML', 'strip'],
  ['Simvastatin', 'SIM', 'strip'],
  ['Captopril', 'CAP', 'strip'],
  ['Asam mefenamat', 'MEF', 'strip'],
  ['Ambroxol sirup', 'AMS', 'bottle'],
  ['Ciprofloxacin', 'CIP', 'strip'],
  ['Cefadroxil', 'CFD', 'strip'],
  ['Domperidone', 'DOM', 'strip'],
  ['Allopurinol', 'ALP', 'strip'],
  ['Salbutamol', 'SAL', 'strip'],
  ['Vitamin C', 'VTC', 'box'],
  ['Lansoprazole', 'LNS', 'box'],
  ['Diclofenac gel', 'DCG', 'tube'],
  ['Bisoprolol', 'BSP', 'strip'],
  ['Mebendazole', 'MBZ', 'strip'],
  ['Ketoconazole krim', 'KTK', 'tube'],
  ['Acyclovir krim', 'ACK', 'tube'],
  ['Ibuprofen', 'IBU', 'strip'],
  ['Antasida sirup', 'ANS', 'bottle'],
  ['Guaifenesin', 'GFN', 'strip'],
  ['Hidrokortison krim', 'HDK', 'tube'],
  ['Zinc', 'ZNC', 'strip'],
  ['Kalsium laktat', 'KAL', 'box'],
];

const strengths = [5, 10, 20, 25, 50, 100, 200, 250, 400, 500];

// rand is a small fixed random series, so the made-up stock is the same on
// every load.
function rand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let x = Math.imul(s ^ (s >>> 15), 1 | s);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

// catalog is every medicine the shop keeps: the named ones first, then made
// up ones (base, strength and maker), 1,300 in all.
export const catalog: Medicine[] = (() => {
  const out = [...named];
  const r = rand(7);
  for (let i = 0; out.length < 1300; i++) {
    const [base, code, unit] = bases[i % bases.length];
    const mg = strengths[Math.floor(i / bases.length) % strengths.length];
    const maker = Math.floor(i / (bases.length * strengths.length));
    out.push({
      sku: `${code}-${String(mg).padStart(3, '0')}-${maker + 1}`,
      name: `${base} ${mg} mg`,
      maker: makers[maker % makers.length],
      unit,
      cost: 1000 + Math.round(r() * 30) * 100,
    });
  }
  return out;
})();

const bySku = new Map(catalog.map((m) => [m.sku, m]));

export function medicineOf(sku: string): Medicine {
  const m = bySku.get(sku);
  if (!m) throw new Error(`no medicine ${sku}`);
  return m;
}

const ymd = (year: number, month: number, day: number): Ymd => ({ year, month, day });
const batch = (no: string, expiry: Ymd, qty: number): Batch => ({ no, expiry, qty });

// The rows the mockups show, and the ones that need action (low, out,
// expired, an expiry within three months), per warehouse; the rest is made
// up. The main warehouse holds 1,284 batches, one per line of its stock count.
const special: Record<string, StockItem[]> = {
  depan: [
    { sku: 'PCT-500', min: 20, batches: [batch('B2512-11', ymd(2027, 1, 10), 40), batch('B2606-11', ymd(2027, 8, 31), 100)] },
    { sku: 'AMX-500', min: 50, batches: [batch('A2603-07', ymd(2027, 2, 28), 32)] },
    { sku: 'OMP-020', min: 10, batches: [] },
    { sku: 'CTM-004', min: 30, batches: [batch('C2512-02', ymd(2026, 12, 1), 40)] },
    { sku: 'PVI-030', min: 5, batches: [batch('B2510-03', ymd(2026, 12, 2), 6)] },
  ],
  belakang: [
    { sku: 'AMX-500', min: 20, batches: [batch('A2601-02', ymd(2027, 1, 31), 30), batch('A2606-04', ymd(2027, 9, 30), 50)] },
    { sku: 'OMP-020', min: 5, batches: [batch('O2604-01', ymd(2027, 6, 30), 24)] },
    { sku: 'PCT-500', min: 20, batches: [batch('B2606-12', ymd(2027, 10, 31), 400)] },
  ],
  bekasi: [
    { sku: 'PCT-500', min: 20, batches: [batch('B2605-01', ymd(2027, 7, 31), 90)] },
    { sku: 'AMX-500', min: 30, batches: [batch('A2602-05', ymd(2027, 2, 15), 18)] },
  ],
};

// How many medicines each warehouse keeps, and in the made-up part how many
// more of them are low, have expired, expire within a month and within
// three months. With the special rows: 3 expired, 4 within a month and 7
// within three months in all.
interface Plan {
  kinds: number;
  low: number;
  expired: number;
  month: number;
  soon: number;
  seed: number;
}

const plan: Record<string, Plan> = {
  depan: { kinds: 1284, low: 4, expired: 0, month: 2, soon: 2, seed: 11 },
  belakang: { kinds: 402, low: 1, expired: 1, month: 0, soon: 1, seed: 23 },
  bekasi: { kinds: 956, low: 2, expired: 0, month: 1, soon: 1, seed: 37 },
};

// expiryAt is the expiry of the i-th made-up medicine: after the low ones
// come the expired, then those within a month, within three months, then the
// rest (5 to 25 months away).
function expiryAt(p: Plan, i: number, r: () => number): Ymd {
  let k = i - p.low;
  if (k >= 0 && k < p.expired) return ymd(2026, 12, 5 + (i % 5));
  k -= p.expired;
  if (k >= 0 && k < p.month) return ymd(2027, 1, 3 + (i % 8));
  k -= p.month;
  if (k >= 0 && k < p.soon) return ymd(2027, 2, 10 + (i % 10));
  const months = 5 + Math.round(r() * 20);
  return ymd(2026 + Math.floor((12 + months) / 12), ((12 + months - 1) % 12) + 1, 28);
}

function madeUp(id: string): StockItem[] {
  const p = plan[id];
  const r = rand(p.seed);
  const own = special[id];
  const taken = new Set(own.map((s) => s.sku));
  const skus = catalog.map((m) => m.sku).filter((s) => !taken.has(s));
  const step = skus.length / (p.kinds - own.length);
  const items: StockItem[] = [];
  for (let i = 0; items.length < p.kinds - own.length; i++) {
    const sku = skus[Math.floor(i * step)];
    const min = 10 + Math.round(r() * 4) * 5;
    const low = i < p.low;
    const qty = low ? Math.max(1, min - 4 - Math.round(r() * 5)) : min + 20 + Math.round(r() * 60);
    const exp = expiryAt(p, i, r);
    const no = `${sku.slice(0, 1)}${2500 + i}-${String(1 + Math.round(r() * 20)).padStart(2, '0')}`;
    items.push({ sku, min, batches: [batch(no, exp, qty)] });
  }
  return [...own, ...items];
}

export type Stocks = Record<string, StockItem[]>;

export const startStocks = (): Stocks => Object.fromEntries(startWarehouses.map((w) => [w.id, madeUp(w.id)]));
