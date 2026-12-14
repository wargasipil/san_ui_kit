import { compareYmd, daysBetween, type Ymd } from '@wargasipil/san-ui-kit';
import { inCategory } from './choices';
import { LOW_STOCK, type Product } from './data';

// The list's filter and badges (guidelines section 6, rule 1): category (a
// group or one sub-category), stock (low / out) and expiry (within three
// months). Pure functions, unit-tested in the docs tests.

export type StockState = 'ok' | 'low' | 'out';

export function stockState(p: Pick<Product, 'stock'>): StockState {
  if (p.stock <= 0) return 'out';
  return LOW_STOCK > p.stock ? 'low' : 'ok';
}

// ExpiryBadge is the badge next to the nearest expiry date: red when it is
// gone or under a month away, amber for 1 or 2 months, none from three
// months on.
export type ExpiryBadge = { tone: 'red'; kind: 'expired' | 'underMonth' } | { tone: 'amber'; kind: 'months'; months: number };

// A month here is 30 days; the filter's three months are 90.
const MONTH = 30;
export const SOON_DAYS = 3 * MONTH;

// daysUntil counts the days from today to a date: 0 today, negative after it.
export function daysUntil(day: Ymd, today: Ymd): number {
  const n = daysBetween(today, day) - 1;
  return compareYmd(day, today) < 0 ? -n : n;
}

export function expiryBadge(expiry: Ymd | null, today: Ymd): ExpiryBadge | null {
  if (!expiry) return null;
  const days = daysUntil(expiry, today);
  if (days <= 0) return { tone: 'red', kind: 'expired' };
  if (MONTH > days) return { tone: 'red', kind: 'underMonth' };
  if (SOON_DAYS > days) return { tone: 'amber', kind: 'months', months: Math.floor(days / MONTH) };
  return null;
}

// expiresSoon: the nearest batch expires within three months (or already did).
export function expiresSoon(expiry: Ymd | null, today: Ymd): boolean {
  return expiry !== null && SOON_DAYS > daysUntil(expiry, today);
}

export type StockFilter = 'all' | 'low' | 'out';
export const stockFilters: readonly StockFilter[] = ['all', 'low', 'out'];

export interface ProdFilter {
  // category is a group's or sub-category's id; '' shows every category.
  category: string;
  stock: StockFilter;
  // soon shows only medicines whose nearest batch expires within three months.
  soon: boolean;
}

export const noFilter: ProdFilter = { category: '', stock: 'all', soon: false };

export function applyFilter(rows: readonly Product[], f: ProdFilter, today: Ymd): Product[] {
  return rows.filter(
    (p) =>
      (f.category === '' || inCategory(p.category, f.category)) &&
      (f.stock === 'all' || stockState(p) === f.stock) &&
      (!f.soon || expiresSoon(p.expiry, today)),
  );
}

// filterCount is how many filters are on (the Filter button shows it).
export const filterCount = (f: ProdFilter) => (f.category ? 1 : 0) + (f.stock !== 'all' ? 1 : 0) + (f.soon ? 1 : 0);

// searchFields are what the toolbar's search looks in: name, SKU and barcode.
export const searchFields = (p: Product) => [p.name, p.sku, p.barcode];
