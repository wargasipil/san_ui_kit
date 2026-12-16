import { addDays, compareYmd, daysBetween, type StatementPeriod, type Ymd } from '@wargasipil/san-ui-kit';

export { shopName } from '../../shared/ShopFrame';

// The made-up books of the example shop, Apotek Sehat. An app reads its
// statements from its server; here every amount is worked out from the
// dates, so each day, week, month and year has its own numbers and the
// balance sheet always balances. The year 2026 holds the numbers of the
// design mockups.

// The example's "today": 2026 is over, its books are closed; January 2027 is open.
export const today: Ymd = { year: 2027, month: 1, day: 20 };
export const lastClosed: Ymd = { year: 2026, month: 12, day: 31 };

// closed: the books of a period are closed when it ends on or before 31 December 2026.
export const isClosed = (p: StatementPeriod) => compareYmd(p.end, lastClosed) <= 0;

export type Flows = Record<
  'sales' | 'returns' | 'cogs' | 'wages' | 'rent' | 'utilities' | 'depreciation' | 'other' | 'otherIncome' | 'tax',
  number
>;

const flows2026: Flows = {
  sales: 1032400000,
  returns: -12300000,
  cogs: -765075000,
  wages: -96000000,
  rent: -36000000,
  utilities: -14400000,
  depreciation: -6000000,
  other: -5200000,
  otherIncome: 120000,
  tax: -5162000,
};
const flows2025: Flows = {
  sales: 921800000,
  returns: -10100000,
  cogs: -689420000,
  wages: -84000000,
  rent: -36000000,
  utilities: -13200000,
  depreciation: -6000000,
  other: -4600000,
  otherIncome: 40000,
  tax: -4609000,
};

const thousands = (n: number) => Math.round(n / 1000) * 1000;

// scaleFlows scales a year's amounts; `spread` lets each account move a
// little on its own (up to ±spread), so the change column is not the same
// on every line.
function scaleFlows(base: Flows, f: number, seed = 0, spread = 0): Flows {
  const out = Object.fromEntries(
    Object.entries(base).map(([k, v], i) => [k, thousands(v * f * (1 + (((seed + i * 37) % 11) - 5) * (spread / 5)))]),
  ) as Flows;
  // The final income tax is 0.5% of the turnover.
  return { ...out, tax: -Math.round(out.sales * 0.005) };
}

const yearFlows = (year: number): Flows =>
  year === 2026 ? flows2026 : year === 2025 ? flows2025 : year > 2026 ? scaleFlows(flows2026, 1.08 ** (year - 2026)) : scaleFlows(flows2025, 0.9 ** (2025 - year));

// wiggle makes days and weeks differ a little (0.92 to 1.08), the same every time.
const wiggle = (d: Ymd) => 0.92 + (((d.year * 372 + d.month * 31 + d.day) * 7919) % 97) / 97 / 6.25;

// flowsOf gives the profit and loss amounts of a period.
export function flowsOf(p: StatementPeriod): Flows {
  if (p.kind === 'year') return yearFlows(p.start.year);
  const days = daysBetween(p.start, p.end);
  const seed = p.start.year * 372 + p.start.month * 31 + p.start.day;
  return scaleFlows(yearFlows(p.start.year), (days / 365) * wiggle(p.start), seed, 0.05);
}

export const netProfit = (f: Flows) => Object.values(f).reduce((a, b) => a + b, 0);

export type Balances = Record<
  'cash' | 'receivables' | 'stock' | 'equipment' | 'accDep' | 'payables' | 'taxDue' | 'capital' | 'retained' | 'yearProfit',
  number
>;

type YearEnd = Omit<Balances, 'retained'>;

const end2026: YearEnd = {
  cash: 184500000,
  receivables: 12800000,
  stock: 312000000,
  equipment: 60000000,
  accDep: -24000000,
  payables: 98200000,
  taxDue: 5162000,
  capital: 250000000,
  yearProfit: 92383000,
};
const end2025: YearEnd = {
  cash: 151200000,
  receivables: 9400000,
  stock: 288600000,
  equipment: 60000000,
  accDep: -18000000,
  payables: 104600000,
  taxDue: 4609000,
  capital: 250000000,
  yearProfit: 73911000,
};

function yearEnd(year: number): YearEnd {
  if (year <= 2025) return end2025;
  if (year === 2026) return end2026;
  const g = 1.1 ** (year - 2026);
  return {
    ...end2026,
    cash: thousands(end2026.cash * g),
    receivables: thousands(end2026.receivables * g),
    stock: thousands(end2026.stock * g),
    accDep: end2026.accDep - 6000000 * (year - 2026),
    payables: thousands(end2026.payables * g),
    taxDue: -yearFlows(year).tax,
    yearProfit: netProfit(yearFlows(year)),
  };
}

// balancesAt gives the balance sheet as of a day: between the two year ends,
// the year's profit so far, and retained earnings making it balance.
export function balancesAt(d: Ymd): Balances {
  const before = yearEnd(d.year - 1);
  const after = yearEnd(d.year);
  const jan1 = { year: d.year, month: 1, day: 1 };
  const frac = daysBetween(jan1, d) / daysBetween(jan1, { year: d.year, month: 12, day: 31 });
  const mid = (k: keyof YearEnd) => thousands(before[k] + (after[k] - before[k]) * frac);
  const b = {
    cash: mid('cash'),
    receivables: mid('receivables'),
    stock: mid('stock'),
    equipment: mid('equipment'),
    accDep: mid('accDep'),
    payables: mid('payables'),
    taxDue: mid('taxDue'),
    capital: after.capital,
    yearProfit: thousands(after.yearProfit * frac),
  };
  const assets = b.cash + b.receivables + b.stock + b.equipment + b.accDep;
  return { ...b, retained: assets - b.payables - b.taxDue - b.capital - b.yearProfit };
}

export const totalEquity = (b: Balances) => b.capital + b.retained + b.yearProfit;

// The day before a period starts: its opening balances.
export const openingDay = (p: StatementPeriod) => addDays(p.start, -1);
