import { addDays, todayOf, type Ymd } from '@wargasipil/san-ui-kit';

// Fake data of one pharmacy product. An app loads it from its server; the
// dates here are counted from today, so the warnings always show. Every name
// is made up.

const today = todayOf();
const day = (n: number): Ymd => addDays(today, n);

export const shop = 'Apotek Sehat';

export const product = {
  name: 'Paracetamol 500 mg',
  sku: 'PCT-500',
  maker: 'Farma Nusantara',
  barcode: '8990000500123',
  price: 1200,
  cost: 780,
};

export interface Batch {
  no: string;
  expiry: Ymd;
  qty: number;
  cost: number;
  supplier: string;
}

export const batches: Batch[] = [
  { no: 'B2512-11', expiry: day(20), qty: 40, cost: 740, supplier: 'PT Contoh Medika' },
  { no: 'B2611-07', expiry: day(62), qty: 240, cost: 780, supplier: 'CV Contoh Farma' },
  { no: 'B2609-02', expiry: day(290), qty: 600, cost: 760, supplier: 'CV Contoh Farma' },
  { no: 'B2611-21', expiry: day(700), qty: 360, cost: 790, supplier: 'CV Contoh Farma' },
];

// soldPerDay is the last 30 days, oldest first (912 tablets).
export const soldPerDay = [
  32, 31, 25, 30, 34, 29, 27, 33, 30, 26, 32, 35, 28, 30, 29, 31, 27, 34, 33, 30, 28, 32, 29, 31, 30, 27, 33, 35, 30, 31,
];

export const units = [
  { unit: 'tablet', perBase: 1, price: 1200, margin: 35 },
  { unit: 'strip', perBase: 10, price: 11000, margin: 29 },
  { unit: 'box', perBase: 100, price: 100000, margin: 22 },
] as const;

export const bulkPrices = [
  { unit: 'tablet', minQty: 50, price: 1100 },
  { unit: 'strip', minQty: 10, price: 10500 },
] as const;

export const discounts = [
  { id: 'yearEnd', percent: 5, from: day(-12), to: day(18) },
  { id: 'member', percent: 3, from: day(-200), to: day(165) },
] as const;

export const movements = [
  { date: day(0), type: 'out', qty: -12, ref: 'INV-26-04811' },
  { date: day(-1), type: 'out', qty: -30, ref: 'INV-26-04790' },
  { date: day(-9), type: 'in', qty: 240, ref: 'PO-2611-007' },
  { date: day(-15), type: 'adjust', qty: -2, ref: 'OPN-2611-02' },
  { date: day(-31), type: 'in', qty: 600, ref: 'PO-2609-002' },
] as const;

export const stocktakes = [
  { date: day(-15), counted: 1046, system: 1048 },
  { date: day(-46), counted: 812, system: 812 },
  { date: day(-77), counted: 1130, system: 1131 },
];

export const sellingPrices = [
  { date: day(-40), oldPrice: 1100, newPrice: 1200, by: 'Rina' },
  { date: day(-230), oldPrice: 1000, newPrice: 1100, by: 'Budi' },
];

export const restockPrices = [
  { date: day(-9), supplier: 'CV Contoh Farma', cost: 780 },
  { date: day(-31), supplier: 'CV Contoh Farma', cost: 760 },
  { date: day(-70), supplier: 'PT Contoh Medika', cost: 740 },
];

export const sales = [
  { date: day(0), invoice: 'INV-26-04811', qty: 12, total: 14400 },
  { date: day(-1), invoice: 'INV-26-04790', qty: 30, total: 33000 },
  { date: day(-1), invoice: 'INV-26-04785', qty: 10, total: 12000 },
  { date: day(-2), invoice: 'INV-26-04761', qty: 20, total: 22000 },
];

// makers are the product's manufacturers, with the same codes and names as
// in the Manufacturers example, whose detail page each row links to.
export const makers = [
  { code: 'PAB-002', name: 'Farma Nusantara', role: 'main' },
  { code: 'PAB-003', name: 'Medika Abadi', role: 'alternative' },
] as const;

export const onOrder = [
  { ref: 'PO-2612-014', supplier: 'CV Contoh Farma', qty: 300 },
  { ref: 'PO-2612-019', supplier: 'PT Contoh Medika', qty: 200 },
];

export const lastRestock = { date: day(-9), supplier: 'CV Contoh Farma' };
export const lastStocktake = { date: day(-15), difference: -2 };
export const lastSoldAt = '09:41';
