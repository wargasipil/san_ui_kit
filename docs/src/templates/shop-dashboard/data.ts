// The made-up numbers of the shop's dashboard. An app asks its server for
// them; the page reads the real time, here the clock is fixed at Monday
// 14 Dec 2026, 15:40 so the example always shows the same day.

export const clock = { year: 2026, month: 12, day: 14, hour: 15, minute: 40 };

export type Period = 'today' | 'week' | 'month';
export const periods: readonly Period[] = ['today', 'week', 'month'];

export type Role = 'owner' | 'cashier';
export const roles: readonly Role[] = ['owner', 'cashier'];

// Unit is how a medicine is counted in the best sellers.
export type Unit = 'strip' | 'bottle' | 'box';

export interface Seller {
  sku: string;
  name: string;
  qty: number;
  unit: Unit;
}

export interface CashierTotal {
  name: string;
  total: number;
  count: number;
}

export interface OwnerNumbers {
  revenue: number;
  prevRevenue: number;
  profit: number;
  prevProfit: number;
  count: number;
  prevCount: number;
  best: Seller[];
  cashiers: CashierTotal[];
}

// The cash in the drawer does not depend on the period.
export const drawerCash = 2_450_000;

// The 7 days up to today (Tuesday 8 to Monday 14 Dec), this week's revenue
// and the same weekday a week before.
export const week = [
  { day: { month: 12, day: 8 }, value: 3_650_000, compare: 3_420_000 },
  { day: { month: 12, day: 9 }, value: 4_020_000, compare: 3_760_000 },
  { day: { month: 12, day: 10 }, value: 3_480_000, compare: 3_590_000 },
  { day: { month: 12, day: 11 }, value: 4_310_000, compare: 3_880_000 },
  { day: { month: 12, day: 12 }, value: 4_960_000, compare: 4_420_000 },
  { day: { month: 12, day: 13 }, value: 4_150_000, compare: 3_990_000 },
  { day: { month: 12, day: 14 }, value: 4_812_000, compare: 4_296_000 },
];

const pct = { sku: 'PCT-500', name: 'Paracetamol 500 mg', unit: 'strip' } as const;
const amx = { sku: 'AMX-500', name: 'Amoxicillin 500 mg', unit: 'strip' } as const;
const vtc = { sku: 'VTC-500', name: 'Vitamin C 500 mg', unit: 'bottle' } as const;
const omp = { sku: 'OMP-020', name: 'Omeprazole 20 mg', unit: 'box' } as const;

export const ownerNumbers: Record<Period, OwnerNumbers> = {
  today: {
    revenue: 4_812_000,
    prevRevenue: 4_296_000,
    profit: 1_204_000,
    prevProfit: 1_115_000,
    count: 52,
    prevCount: 54,
    best: [
      { ...pct, qty: 42 },
      { ...amx, qty: 18 },
      { ...vtc, qty: 11 },
    ],
    cashiers: [
      { name: 'Dewi', total: 2_612_000, count: 28 },
      { name: 'Rudi', total: 2_200_000, count: 24 },
    ],
  },
  week: {
    revenue: 29_382_000,
    prevRevenue: 27_356_000,
    profit: 7_318_000,
    prevProfit: 6_902_000,
    count: 318,
    prevCount: 301,
    best: [
      { ...pct, qty: 264 },
      { ...amx, qty: 121 },
      { ...omp, qty: 58 },
    ],
    cashiers: [
      { name: 'Dewi', total: 11_940_000, count: 129 },
      { name: 'Rudi', total: 9_870_000, count: 107 },
      { name: 'Bayu', total: 4_310_000, count: 47 },
      { name: 'Sari', total: 3_262_000, count: 35 },
    ],
  },
  month: {
    revenue: 58_640_000,
    prevRevenue: 61_220_000,
    profit: 14_480_000,
    prevProfit: 14_970_000,
    count: 634,
    prevCount: 662,
    best: [
      { ...pct, qty: 531 },
      { ...amx, qty: 240 },
      { ...omp, qty: 112 },
    ],
    cashiers: [
      { name: 'Dewi', total: 22_510_000, count: 252 },
      { name: 'Rudi', total: 19_880_000, count: 216 },
      { name: 'Bayu', total: 8_960_000, count: 97 },
      { name: 'Sari', total: 7_290_000, count: 69 },
    ],
  },
};

// Tone of a to-do: urgent (red), soon (amber), info (indigo), plain (grey).
export type Tone = 'urgent' | 'soon' | 'info' | 'plain';

// Todo is one line of "Needs action" / "For this shift": its text key, its
// number (a count, money or a time) and the page it opens.
export interface Todo {
  id: string;
  tone: Tone;
  value: { count: number } | { money: number } | { time: string };
  // link names the page and its parameters (see links in dashboard.ts).
  link: { page: string; params?: Record<string, string> };
}

export const ownerTodos: Todo[] = [
  { id: 'lowStock', tone: 'soon', value: { count: 23 }, link: { page: 'products' } },
  { id: 'expired', tone: 'urgent', value: { count: 3 }, link: { page: 'batches' } },
  { id: 'rx', tone: 'info', value: { count: 12 }, link: { page: 'prescriptions' } },
  // PO-2611-009 of Rimba Sehat Farma, received 10 Nov on 30 days: due 10 Dec.
  { id: 'overdue', tone: 'urgent', value: { money: 8_420_000 }, link: { page: 'supplier', params: { code: 'PEM-001', tab: 'bills' } } },
  { id: 'waiting', tone: 'soon', value: { count: 3 }, link: { page: 'purchases' } },
];

export const cashierTodos: Todo[] = [
  { id: 'closeCash', tone: 'plain', value: { time: '16:00' }, link: { page: 'money' } },
  { id: 'rxWaiting', tone: 'soon', value: { count: 2 }, link: { page: 'prescriptions' } },
  // J-2612-0192 is the draft sale of the Orders example.
  { id: 'draft', tone: 'info', value: { count: 1 }, link: { page: 'order', params: { no: 'J-2612-0192' } } },
];

export type ActivityKind = 'sold' | 'sent' | 'counted';

export interface Activity {
  id: string;
  time: string;
  who: string;
  kind: ActivityKind;
  // what is the document's number or the warehouse's name.
  what: string;
  link: { page: string; params?: Record<string, string> };
}

export const activity: Activity[] = [
  { id: 'a1', time: '15:32', who: 'Dewi', kind: 'sold', what: 'J-2612-0194', link: { page: 'order', params: { no: 'J-2612-0194' } } },
  { id: 'a2', time: '15:02', who: 'Bayu', kind: 'sent', what: 'PO-2612-018', link: { page: 'purchase', params: { no: 'PO-2612-018' } } },
  { id: 'a3', time: '11:40', who: 'Sari', kind: 'counted', what: 'Gudang depan', link: { page: 'counts', params: { warehouse: 'depan' } } },
];

// The cashier Dewi's shift and her own numbers.
export const shift = { name: 'Dewi', warehouse: 'Gudang depan', from: '08:00', to: '16:00' };

export const lastSale = { time: '15:32', no: 'J-2612-0194' };

export interface CashierNumbers {
  total: number;
  count: number;
  items: number;
}

export const cashierNumbers: Record<Period, CashierNumbers> = {
  today: { total: 2_612_000, count: 28, items: 96 },
  week: { total: 11_940_000, count: 129, items: 452 },
  month: { total: 22_510_000, count: 252, items: 887 },
};

// Dewi's sales per hour of today's shift (08 to 15) and the same hour last Monday.
export const hours = [
  { hour: 8, value: 180_000, compare: 150_000 },
  { hour: 9, value: 310_000, compare: 280_000 },
  { hour: 10, value: 265_000, compare: 300_000 },
  { hour: 11, value: 402_000, compare: 350_000 },
  { hour: 12, value: 290_000, compare: 310_000 },
  { hour: 13, value: 355_000, compare: 330_000 },
  { hour: 14, value: 470_000, compare: 400_000 },
  { hour: 15, value: 340_000, compare: 380_000 },
];

// Dewi's sales per day of the last 7 days (her days off are 0).
export const cashierWeek = [1_820_000, 2_140_000, 0, 1_960_000, 2_310_000, 1_098_000, 2_612_000];

// Dewi's sales per day this month (1 to 14 Dec).
export const cashierMonth = [
  1_640_000, 1_720_000, 0, 1_880_000, 2_050_000, 1_310_000, 1_970_000, 1_820_000, 2_140_000, 0, 1_960_000, 2_310_000,
  1_098_000, 2_612_000,
];
