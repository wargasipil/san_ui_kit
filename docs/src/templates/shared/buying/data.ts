import { addDays, compareYmd, type Ymd } from '@wargasipil/san-ui-kit';

// The made-up buying side of the pharmacy "Apotek Sehat", shared by the
// Purchase orders, Price agreements and Suppliers examples: the suppliers
// with their payment terms, the medicines the shop buys (with the stock on
// hand and the weekly sales the Create PO hints show) and the prices agreed
// with each supplier. Every company, code and price is made up. The clock is
// fixed (14 December 2026), so the badges and the tests do not move.

export const today: Ymd = { year: 2026, month: 12, day: 14 };

export const ymd = (year: number, month: number, day: number): Ymd => ({ year, month, day });

export interface BuySupplier {
  code: string;
  name: string;
  // termDays is how many days after receiving the goods a bill is due.
  termDays: number;
}

// The same suppliers (codes and names) as the Suppliers example.
export const buySuppliers: readonly BuySupplier[] = [
  { code: 'PEM-001', name: 'Rimba Sehat Farma', termDays: 30 },
  { code: 'PEM-002', name: 'Bening Medika Distribusi', termDays: 30 },
  { code: 'PEM-003', name: 'Nusa Pelangi Grosir', termDays: 14 },
  { code: 'PEM-004', name: 'Pelita Embun Farmasi', termDays: 45 },
  { code: 'PEM-005', name: 'Karya Ombak Medika', termDays: 7 },
];

export function supplierOf(code: string): BuySupplier {
  const s = buySuppliers.find((x) => x.code === code);
  if (!s) throw new Error(`no supplier ${code}`);
  return s;
}

// BuyUnit is the unit a medicine is bought in (a box holds strips).
export type BuyUnit = 'box' | 'strip' | 'bottle' | 'tube';
export const buyUnits: readonly BuyUnit[] = ['box', 'strip', 'bottle', 'tube'];

export interface BuyMedicine {
  sku: string;
  // barcode is what a scanner reads (the search box takes it too).
  barcode: string;
  name: string;
  // units it can be bought in, the usual one first.
  units: readonly BuyUnit[];
  // stock on hand in the usual unit, over every warehouse.
  stock: number;
  // weekly is the average sold per week, in the usual unit.
  weekly: number;
  // min is the stock under which the medicine is suggested for restock.
  min: number;
  // price is the last buy price of the usual unit.
  price: number;
}

const med = (sku: string, barcode: string, name: string, units: BuyUnit[], stock: number, weekly: number, min: number, price: number) =>
  ({ sku, barcode, name, units, stock, weekly, min, price }) satisfies BuyMedicine;

// The medicines of the mockups first, then a few more for the search.
export const buyCatalog: readonly BuyMedicine[] = [
  med('AMX-500', '8990001000028', 'Amoxicillin 500 mg', ['box', 'strip'], 3, 9, 10, 78000),
  med('PCT-500', '8990001000011', 'Paracetamol 500 mg', ['box', 'strip'], 6, 12, 10, 42000),
  med('OMP-020', '8990001000080', 'Omeprazole 20 mg', ['box'], 4, 3, 5, 96000),
  med('VTC-500', '8990001000059', 'Vitamin C 500 mg', ['bottle', 'box'], 18, 5, 8, 24000),
  med('AML-005', '8990001000042', 'Amlodipine 5 mg', ['box', 'strip'], 12, 6, 6, 61000),
  med('MET-500', '8990001000066', 'Metformin 500 mg', ['box', 'strip'], 9, 7, 8, 48000),
  med('CTM-004', '8990001000073', 'CTM 4 mg', ['box', 'strip'], 40, 4, 10, 8500),
  med('IBU-400', '8990001000103', 'Ibuprofen 400 mg', ['box', 'strip'], 7, 5, 6, 52000),
  med('CFX-500', '8990001000134', 'Cefadroxil 500 mg', ['box'], 2, 2, 4, 185000),
  med('LOR-010', '8990001000158', 'Loratadine 10 mg', ['box', 'strip'], 5, 3, 4, 64000),
  med('SLB-002', '8990001000141', 'Salbutamol 2 mg', ['box'], 6, 2, 3, 42000),
  med('PVI-030', '8990001000097', 'Povidone iodine 30 ml', ['bottle'], 25, 4, 10, 14000),
  med('GEN-005', '8990001000172', 'Salep gentamisin 5 g', ['tube'], 20, 2, 6, 11000),
  med('CTZ-010', '8990001000189', 'Cetirizine 10 mg', ['box', 'strip'], 11, 4, 5, 39000),
  med('SIM-020', '8990001000196', 'Simvastatin 20 mg', ['box'], 8, 3, 4, 58000),
  med('LNS-030', '8990001000202', 'Lansoprazole 30 mg', ['box'], 3, 2, 3, 88000),
];

export function buyMedicineOf(sku: string): BuyMedicine {
  const m = buyCatalog.find((x) => x.sku === sku);
  if (!m) throw new Error(`no medicine ${sku}`);
  return m;
}

// findBuyMedicine matches a search box's text: a barcode exactly, else the
// name or SKU containing it (case-insensitive).
export function findBuyMedicine(text: string): BuyMedicine[] {
  const q = text.trim().toLowerCase();
  if (q === '') return [];
  const code = buyCatalog.find((m) => m.barcode === q);
  if (code) return [code];
  return buyCatalog.filter((m) => m.name.toLowerCase().includes(q) || m.sku.toLowerCase().includes(q));
}

// restockSuggestions are the medicines under their minimum, with the amount
// that covers two weeks of sales above it (at least one).
export function restockSuggestions(): { sku: string; qty: number }[] {
  return buyCatalog
    .filter((m) => m.min > m.stock)
    .map((m) => ({ sku: m.sku, qty: Math.max(1, m.min + m.weekly * 2 - m.stock) }));
}

// An agreement is a price agreed with a supplier for one medicine in one
// unit, from a day until a day (open-ended when `to` is null).
export interface Agreement {
  id: string;
  supplier: string;
  sku: string;
  unit: BuyUnit;
  price: number;
  from: Ymd;
  to: Ymd | null;
  // lastBought is the price of the last purchase under it, when there was one.
  lastBought?: number;
}

// 'active' (in force), 'ending' (in force, ends within 30 days), 'upcoming'
// (starts later) or 'expired'.
export type AgreementStatus = 'active' | 'ending' | 'upcoming' | 'expired';

export const ENDING_DAYS = 30;

const daysBetween = (a: Ymd, b: Ymd) =>
  Math.round((Date.UTC(b.year, b.month - 1, b.day) - Date.UTC(a.year, a.month - 1, a.day)) / 864e5);

// daysLeft is how many days an agreement still runs (null: open-ended).
export const daysLeft = (a: Agreement, day: Ymd = today) => (a.to ? daysBetween(day, a.to) : null);

export function agreementStatus(a: Agreement, day: Ymd = today): AgreementStatus {
  if (compareYmd(a.from, day) > 0) return 'upcoming';
  if (a.to && compareYmd(a.to, day) < 0) return 'expired';
  const left = daysLeft(a, day);
  return left !== null && ENDING_DAYS >= left ? 'ending' : 'active';
}

// inForce is true for an agreement that holds on the day.
export const inForce = (a: Agreement, day: Ymd = today) => {
  const s = agreementStatus(a, day);
  return s === 'active' || s === 'ending';
};

// agreementFor is the agreement in force for a supplier, medicine and unit.
export function agreementFor(list: readonly Agreement[], supplier: string, sku: string, unit: BuyUnit, day: Ymd = today) {
  return list.find((a) => a.supplier === supplier && a.sku === sku && a.unit === unit && inForce(a, day));
}

// overAgreed is how much the last purchase cost above the agreed price
// (the red "last bought" line); 0 when it was not above.
export const overAgreed = (a: Agreement) => Math.max(0, (a.lastBought ?? 0) - a.price);

// The rows of the mockup first, then made-up ones: 46 in force (3 of them
// ending soon), 1 upcoming, 12 expired.
export const startAgreements = (): Agreement[] => {
  const yearRound = { from: ymd(2026, 1, 1), to: ymd(2026, 12, 31) };
  const shown: Agreement[] = [
    { id: 'K-001', supplier: 'PEM-001', sku: 'AMX-500', unit: 'box', price: 78000, from: ymd(2026, 1, 1), to: ymd(2027, 6, 30), lastBought: 81000 },
    { id: 'K-002', supplier: 'PEM-001', sku: 'PCT-500', unit: 'box', price: 42000, from: ymd(2026, 1, 1), to: ymd(2027, 6, 30), lastBought: 42000 },
    { id: 'K-003', supplier: 'PEM-002', sku: 'OMP-020', unit: 'box', price: 92000, ...yearRound, from: ymd(2026, 7, 1), lastBought: 96000 },
    { id: 'K-004', supplier: 'PEM-002', sku: 'VTC-500', unit: 'bottle', price: 24000, from: ymd(2027, 1, 1), to: null },
    { id: 'K-005', supplier: 'PEM-003', sku: 'CTM-004', unit: 'box', price: 8200, ...yearRound },
    { id: 'K-006', supplier: 'PEM-004', sku: 'IBU-400', unit: 'box', price: 50000, ...yearRound },
  ];
  const out = [...shown];
  let n = out.length;
  const id = () => `K-${String(++n).padStart(3, '0')}`;
  // 42 more in force (6 suppliers x medicines), none ending, and 12 expired.
  for (let i = 0; out.filter((a) => inForce(a)).length < 46; i++) {
    const m = buyCatalog[i % buyCatalog.length];
    const s = buySuppliers[Math.floor(i / buyCatalog.length) % buySuppliers.length];
    if (out.some((a) => a.supplier === s.code && a.sku === m.sku && a.unit === m.units[0])) continue;
    out.push({ id: id(), supplier: s.code, sku: m.sku, unit: m.units[0], price: Math.round((m.price * 0.97) / 100) * 100, from: ymd(2026, 4, 1), to: ymd(2027, 3, 31) });
  }
  for (let i = 0; i < 12; i++) {
    const m = buyCatalog[(i * 5) % buyCatalog.length];
    const s = buySuppliers[i % buySuppliers.length];
    out.push({ id: id(), supplier: s.code, sku: m.sku, unit: m.units[0], price: Math.round((m.price * 0.93) / 100) * 100, from: ymd(2025, 1, 1), to: addDays(ymd(2025, 6, 30), i * 7) });
  }
  return out;
};
