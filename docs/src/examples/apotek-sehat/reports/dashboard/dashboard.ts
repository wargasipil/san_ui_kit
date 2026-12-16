import type { BarChartPoint } from '@wargasipil/san-ui-kit';
import {
  analyticsHref,
  exampleHref,
  type ShopPage,
  type StockPage,
  purchaseHref,
  settingsHref,
  stockHref,
  supplierHref,
} from '../../shared/links';
import { clock, type Period, periods, type Role, roles, type Todo, type Tone } from './data';

// The logic of the shop's dashboard, without React: the change against the
// period before, the greeting for the hour, the order of the to-dos, the
// chart's points and where each link goes. Unit-tested in
// docs/src/shop-dashboard.test.ts.

type Lang = 'en' | 'id';
const locale = (lang: Lang) => (lang === 'id' ? 'id-ID' : 'en-US');

// readRole reads the role from the link (?role=cashier); the owner's view
// without one.
export const readRole = (value: string | null): Role => (roles.includes(value as Role) ? (value as Role) : 'owner');

// readPeriod reads a period name, today's without a known one.
export const readPeriod = (value: string | null): Period =>
  periods.includes(value as Period) ? (value as Period) : 'today';

export interface Change {
  // percent is the change in whole percent, without its sign.
  percent: number;
  trend: 'up' | 'down' | 'flat';
}

// changeOf compares a number with the one of the period before: +12% is
// { percent: 12, trend: 'up' }. A change under half a percent, or nothing
// before to compare with, is flat.
export function changeOf(now: number, before: number): Change {
  if (!Number.isFinite(before) || before <= 0) return { percent: 0, trend: 'flat' };
  const percent = Math.round(((now - before) / before) * 100);
  if (percent === 0) return { percent: 0, trend: 'flat' };
  return { percent: Math.abs(percent), trend: percent > 0 ? 'up' : 'down' };
}

// marginOf is profit over revenue in whole percent.
export const marginOf = (profit: number, revenue: number) => (revenue > 0 ? Math.round((profit / revenue) * 100) : 0);

// averageOf is the average per item rounded to hundreds (Rp 92.500).
export const averageOf = (total: number, count: number) => (count > 0 ? Math.round(total / count / 100) * 100 : 0);

export type Greeting = 'morning' | 'midday' | 'afternoon' | 'evening';

// greetingOf picks the greeting for the hour, the way Indonesian splits the
// day: pagi until 11, siang until 15, sore until 18, then malam.
export function greetingOf(hour: number): Greeting {
  if (hour < 11) return 'morning';
  if (hour < 15) return 'midday';
  if (hour < 18) return 'afternoon';
  return 'evening';
}

const toneOrder: Record<Tone, number> = { urgent: 0, soon: 1, info: 2, plain: 3 };

// sortTodos puts the urgent (red) to-dos first, then the soon (amber), the
// info (indigo) and the plain (grey) ones, keeping the order within a tone.
export const sortTodos = <T extends Pick<Todo, 'tone'>>(todos: readonly T[]): T[] =>
  [...todos].sort((a, b) => toneOrder[a.tone] - toneOrder[b.tone]);

// compactParts splits money into a short number and its scale for the
// phone's tiles and the lists: 4,812,000 -> { n: '4,81', scale: 'million' }
// in Indonesian ('4.81' in English), 936,000 -> '936' thousand. Three
// digits at most, trailing zeros dropped (2,450,000 -> '2,45', 1,200,000 -> '1,2').
export function compactParts(n: number, lang: Lang): { n: string; scale: 'million' | 'thousand' | 'none' } {
  const abs = Math.abs(n);
  const [div, scale] = abs >= 1e6 ? [1e6, 'million' as const] : abs >= 1e3 ? [1e3, 'thousand' as const] : [1, 'none' as const];
  const v = n / div;
  const digits = scale === 'none' ? 0 : Math.abs(v) >= 100 ? 0 : Math.abs(v) >= 10 ? 1 : 2;
  const text = Number(v.toFixed(digits)).toLocaleString(locale(lang), { maximumFractionDigits: digits });
  return { n: text, scale };
}

// dateLine is the day of the clock: "Senin, 14 Des 2026" (without the year:
// "Senin, 14 Des").
export function dateLine(lang: Lang, year = true): string {
  const d = new Date(clock.year, clock.month - 1, clock.day);
  return d.toLocaleDateString(locale(lang), {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    ...(year ? { year: 'numeric' } : {}),
  });
}

// weekday is a day's short name: "Sen", "Mon".
export function weekday(month: number, day: number, lang: Lang): string {
  const d = new Date(clock.year, month - 1, day);
  return d.toLocaleDateString(locale(lang), { weekday: 'short' }).replace(/\.$/, '');
}

// weekPoints turns the 7 days into the chart's points, each day with its
// short name and last week's value as the dashed line.
export function weekPoints(
  days: readonly { day: { month: number; day: number }; value: number; compare: number }[],
  lang: Lang,
): BarChartPoint[] {
  return days.map((d) => ({ label: weekday(d.day.month, d.day.day, lang), value: d.value, compare: d.compare }));
}

// hourPoints labels the shift's hours "08" to "15".
export const hourPoints = (rows: readonly { hour: number; value: number; compare: number }[]): BarChartPoint[] =>
  rows.map((r) => ({ label: String(r.hour).padStart(2, '0'), value: r.value, compare: r.compare }));

// dayPoints labels the last days up to the clock's day: 7 days get their
// weekday, longer runs the day of the month.
export function dayPoints(values: readonly number[], lang: Lang): BarChartPoint[] {
  return values.map((value, i) => {
    const day = clock.day - (values.length - 1 - i);
    const date = new Date(clock.year, clock.month - 1, day);
    const label = values.length <= 7 ? weekday(date.getMonth() + 1, date.getDate(), lang) : String(date.getDate());
    return { label, value };
  });
}

// Link names a page of another example and its parameters.
export interface Link {
  page: string;
  params?: Record<string, string>;
}

// hrefOf is the link to the example page a to-do or an activity opens.
export function hrefOf({ page, params = {} }: Link): string {
  switch (page) {
    case 'batches':
    case 'counts':
    case 'movements':
      return stockHref(page as StockPage, params);
    case 'supplier':
      return supplierHref(params.code, params.tab);
    case 'purchase':
      return purchaseHref(params.no);
    case 'order':
      return exampleHref('orders', params);
    case 'money':
      return exampleHref('cash-bank', params);
    case 'analytics':
      return analyticsHref(params.view);
    case 'settings':
      return settingsHref(params.section);
    default:
      return exampleHref(page as ShopPage, params);
  }
}

// The menu's pages that open another example, and the example's page they
// open. Any other menu page shows the frame's "not built" toast.
const menuLinks: Record<string, Link> = {
  pos: { page: 'pos' },
  orders: { page: 'orders' },
  prescriptions: { page: 'prescriptions' },
  products: { page: 'products' },
  customers: { page: 'customers' },
  batches: { page: 'batches' },
  counts: { page: 'counts' },
  movements: { page: 'movements' },
  warehouses: { page: 'warehouses' },
  categories: { page: 'categories' },
  manufacturers: { page: 'manufacturers' },
  suppliers: { page: 'suppliers' },
  purchases: { page: 'purchases' },
  agreements: { page: 'agreements' },
  analytics: { page: 'analytics', params: { view: 'daily' } },
  money: { page: 'money' },
  users: { page: 'users' },
  settings: { page: 'settings' },
  balance: { page: 'financial-statements' },
  profit: { page: 'financial-statements' },
  cash: { page: 'financial-statements' },
  equity: { page: 'financial-statements' },
};

export const menuPages = Object.keys(menuLinks);

// menuHref is the link of a menu page, or null when no example shows it.
export const menuHref = (value: string): string | null => (menuLinks[value] ? hrefOf(menuLinks[value]) : null);

// The cashier's short menu: the pages a cashier works in.
export const cashierPages = ['home', 'pos', 'orders', 'prescriptions', 'products', 'customers'];
