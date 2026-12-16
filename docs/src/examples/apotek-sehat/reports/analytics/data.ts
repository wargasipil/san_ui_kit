import { addDays, type Ymd } from '@wargasipil/san-ui-kit';
import { catalog, type Unit } from '../../shared/stock/data';

// The made-up sales behind the Analytics example: per day, the sales and the
// cost of goods (HPP) of every medicine the shop sold, and per cashier the
// transactions, sales, items and the time of the last sale. An app loads
// these totals from its server for the period on show.
//
// The clock is fixed (Monday 14 December 2026, 15:40), so the numbers and the
// tests do not move; an app reads the real time. The data covers the 180 days
// up to that day, so even the last 90 days have a whole period before them to
// compare with. The default period (the last 14 days, 1–14 Dec) is shaped to
// show the numbers of the design: sales Rp 59.400.000, HPP Rp 44.500.000,
// profit Rp 14.900.000, and 9% / 7% / 15% more than the 14 days before.
// Every name, number and code is made up.

export const today: Ymd = { year: 2026, month: 12, day: 14 };
export const now = '15:40';
export const DAYS = 180;
// firstDay is the first day with data.
export const firstDay: Ymd = addDays(today, -(DAYS - 1));

// rand is a small fixed random series, so the made-up data is the same on every load.
export function rand(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let x = Math.imul(s ^ (s >>> 15), 1 | s);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
}

// split shares a whole total out in proportion to the weights, in whole
// steps of `step`; the last share with a weight takes what rounding left, so
// they add up.
export function split(total: number, weights: readonly number[], step = 1): number[] {
  const sum = weights.reduce((a, b) => a + b, 0);
  const out = weights.map((w) => (sum === 0 ? 0 : Math.round((total * w) / sum / step) * step));
  const last = Math.max(0, weights.findLastIndex((w) => w > 0));
  out[last] += total - out.reduce((a, b) => a + b, 0);
  return out;
}

// The two periods the design shows, as day indexes (0 = firstDay).
const DEC1 = DAYS - 14; // 1 Dec 2026
const NOV17 = DAYS - 28; // 17 Nov 2026
const target = {
  current: { sales: 59_400_000, cost: 44_500_000 },
  previous: { sales: 54_550_000, cost: 41_600_000 },
};
// The shape of the 14 days of December the chart of the design shows.
const decShape = [3.1, 3.7, 3.4, 4.1, 4.5, 3.9, 4.6, 4.0, 3.6, 4.3, 4.6, 4.9, 4.3, 4.6];

// daySales and dayCosts are the shop's totals per day (whole thousands).
function dayTotals(): { sales: number[]; cost: number[] } {
  const r = rand(11);
  const weekly = [0.97, 0.94, 0.98, 1.0, 1.06, 1.09, 0.96]; // Monday first
  const sales: number[] = [];
  const cost: number[] = [];
  for (let d = 0; d < DAYS; d++) {
    const wd = addDaysWeekday(d);
    const trend = 3_350_000 + d * 2_600;
    sales.push(Math.round((trend * weekly[wd] * (0.9 + r() * 0.2)) / 1000) * 1000);
    cost.push(0);
  }
  const fit = (from: number, shape: number[], t: { sales: number; cost: number }) => {
    const s = split(t.sales, shape, 1000);
    const c = split(t.cost, s.map((v, i) => v * (0.74 + ((i * 7) % 5) * 0.006)), 1000);
    s.forEach((v, i) => {
      sales[from + i] = v;
      cost[from + i] = c[i];
    });
  };
  for (let d = 0; d < DAYS; d++) cost[d] = Math.round((sales[d] * (0.735 + r() * 0.03)) / 1000) * 1000;
  fit(DEC1, decShape, target.current);
  fit(NOV17, sales.slice(NOV17, NOV17 + 14), target.previous);
  return { sales, cost };
}

// addDaysWeekday is the weekday (0 = Monday) of day index d.
function addDaysWeekday(d: number): number {
  // 14 Dec 2026 (the last index) is a Monday.
  return (((d - (DAYS - 1)) % 7) + 7) % 7;
}
export const weekdayOf = addDaysWeekday;

export interface ProductData {
  sku: string;
  name: string;
  unit: Unit;
  // Per day (index 0 = firstDay): units sold, sales and cost of goods, in Rupiah.
  qty: number[];
  value: number[];
  cost: number[];
  // stock today and the shop's minimum for it; expired: the stock on hand is past its date.
  stock: number;
  min: number;
  expired: boolean;
}

// The four medicines the design names: price and cost of one unit, the units
// sold on 1–14 Dec (and the days they sold on), the stock today.
const headline = [
  { sku: 'OMP-020', price: 96_000, unitCost: 81_000, dec: 86, decDays: 13, daily: 5, stock: 12, min: 20, expired: false },
  { sku: 'PCT-500', price: 7_000, unitCost: 5_250, dec: 612, decDays: 14, daily: 40, stock: 1140, min: 100, expired: false },
  { sku: 'AMX-500', price: 13_000, unitCost: 9_100, dec: 240, decDays: 14, daily: 16, stock: 238, min: 50, expired: false },
  { sku: 'PVI-030', price: 28_000, unitCost: 21_000, dec: 22, decDays: 2, daily: 2, stock: 6, min: 5, expired: true },
];

// OTHERS is how many more medicines sold in the period (each less than the four).
const OTHERS = 90;

function build(): ProductData[] {
  const { sales, cost } = dayTotals();
  const r = rand(23);
  const byId = new Map(catalog.map((m) => [m.sku, m]));
  const heads: ProductData[] = headline.map((h, n) => {
    const m = byId.get(h.sku)!;
    const qty: number[] = [];
    for (let d = 0; d < DAYS; d++) qty.push(Math.max(0, Math.round(h.daily * (0.6 + r() * 0.8))));
    const dec = split(
      h.dec,
      Array.from({ length: 14 }, (_, i) => (i < h.decDays ? 0.7 + ((i * (n + 3)) % 7) * 0.1 : 0)),
    );
    dec.forEach((q, i) => (qty[DEC1 + i] = q));
    return {
      sku: h.sku,
      name: m.name,
      unit: m.unit,
      qty,
      value: qty.map((q) => q * h.price),
      cost: qty.map((q) => q * h.unitCost),
      stock: h.stock,
      min: h.min,
      expired: h.expired,
    };
  });
  const skip = new Set(headline.map((h) => h.sku));
  const others = catalog.filter((m) => !skip.has(m.sku)).slice(0, OTHERS);
  const weight = others.map(() => 0.7 + r() * 0.45);
  const margin = others.map(() => 0.2 + r() * 0.14);
  const price = others.map((m, i) => Math.max(1000, Math.round(m.cost / (1 - margin[i]) / 500) * 500));
  const rows: ProductData[] = others.map((m) => ({
    sku: m.sku,
    name: m.name,
    unit: m.unit,
    qty: [],
    value: [],
    cost: [],
    stock: Math.round(8 + r() * 300),
    min: 10,
    expired: false,
  }));
  for (let d = 0; d < DAYS; d++) {
    const restValue = sales[d] - heads.reduce((a, h) => a + h.value[d], 0);
    const restCost = cost[d] - heads.reduce((a, h) => a + h.cost[d], 0);
    const v = split(restValue, weight, 100);
    const c = split(restCost, weight.map((w, i) => w * (1 - margin[i])), 100);
    rows.forEach((row, i) => {
      row.value.push(v[i]);
      row.cost.push(c[i]);
      row.qty.push(Math.max(0, Math.round(v[i] / price[i])));
    });
  }
  return [...heads, ...rows];
}

export const products: ProductData[] = build();

export interface CashierData {
  id: string;
  name: string;
  // user is the person's id in the Users example, when they have a page there.
  user: string | null;
  // Per day: transactions, sales, items, profit and the time of the last sale ('' = no sale).
  tx: number[];
  sales: number[];
  items: number[];
  profit: number[];
  last: string[];
}

// The cashiers; Sari is apt. Sari Wijayanti of the Users example (U-04).
const cashierPlan = [
  { id: 'K-DEWI', name: 'Dewi', user: null, share: 0.34, off: [] as number[], end: '14:58', ticket: 49_000 },
  { id: 'K-RUDI', name: 'Rudi', user: null, share: 0.28, off: [], end: '21:47', ticket: 55_000 },
  { id: 'K-BAYU', name: 'Bayu', user: null, share: 0.22, off: [0], end: '21:10', ticket: 52_000 },
  { id: 'K-SARI', name: 'Sari', user: 'U-04', share: 0.16, off: [0, 6], end: '20:45', ticket: 61_000 },
];

function buildCashiers(): CashierData[] {
  const r = rand(37);
  const out: CashierData[] = cashierPlan.map((c) => ({
    id: c.id,
    name: c.name,
    user: c.user,
    tx: [],
    sales: [],
    items: [],
    profit: [],
    last: [],
  }));
  for (let d = 0; d < DAYS; d++) {
    const wd = weekdayOf(d);
    const dayValue = products.reduce((a, p) => a + p.value[d], 0);
    const dayProfit = dayValue - products.reduce((a, p) => a + p.cost[d], 0);
    const dayItems = products.reduce((a, p) => a + p.qty[d], 0);
    const w = cashierPlan.map((c) => (c.off.includes(wd) ? 0 : c.share * (0.9 + r() * 0.2)));
    // The first cashier takes what rounding leaves: put her last for split, then back.
    const order = [1, 2, 3, 0];
    const ws = order.map((i) => w[i]);
    const s = split(dayValue, ws);
    const p = split(dayProfit, ws);
    const it = split(dayItems, ws);
    order.forEach((ci, k) => {
      const c = out[ci];
      const plan = cashierPlan[ci];
      c.sales.push(s[k]);
      c.profit.push(p[k]);
      c.items.push(it[k]);
      c.tx.push(s[k] === 0 ? 0 : Math.max(1, Math.round(s[k] / (plan.ticket * (0.92 + r() * 0.16)))));
      const isToday = d === DAYS - 1;
      // Today the clock stands at 15:40: the late shift's last sale was just now.
      c.last.push(s[k] === 0 ? '' : isToday && plan.end > now ? '15:38' : plan.end);
    });
  }
  return out;
}

export const cashiers: CashierData[] = buildCashiers();
