import { type SortState, type SortValue, sortRows, textMatch, type Ymd } from '@wargasipil/san-ui-kit';
import type { Unit } from '../../shared/stock/data';
import { cashiers, DAYS, products } from './data';
import { dayAt, dayIndex, indexes } from './figures';
import type { Range } from './period';

// The rows of the Products and Users tables for a period, their search and
// their sort (the phone's Sort sheet sorts with the same values the table's
// column headers use).

export type StockState = 'ok' | 'low' | 'expired';

export interface ProductRow {
  sku: string;
  name: string;
  unit: Unit;
  qty: number;
  value: number;
  profit: number;
  // margin is profit / value (0.16 for 16%).
  margin: number;
  stock: number;
  state: StockState;
  // last is the day it last sold, up to the period's end.
  last: Ymd | null;
}

const sumAt = (xs: readonly number[], at: readonly number[]) => at.reduce((a, i) => a + xs[i], 0);

// lastAt is the last day up to the range's end on which `xs` is above zero.
function lastAt(xs: readonly number[], r: Range): number | null {
  for (let i = Math.min(DAYS - 1, dayIndex(r.end)); i >= 0; i--) if (xs[i] > 0) return i;
  return null;
}

// productRows: every medicine sold in the period.
export function productRows(r: Range): ProductRow[] {
  const at = indexes(r);
  const out: ProductRow[] = [];
  for (const p of products) {
    const qty = sumAt(p.qty, at);
    const value = sumAt(p.value, at);
    if (qty === 0 && value === 0) continue;
    const profit = value - sumAt(p.cost, at);
    const last = lastAt(p.qty, r);
    out.push({
      sku: p.sku,
      name: p.name,
      unit: p.unit,
      qty,
      value,
      profit,
      margin: value === 0 ? 0 : profit / value,
      stock: p.stock,
      state: p.expired ? 'expired' : p.stock < p.min ? 'low' : 'ok',
      last: last === null ? null : dayAt(last),
    });
  }
  return out;
}

export interface UserRow {
  id: string;
  name: string;
  // user is the person's id in the Users example, when they have a page there.
  user: string | null;
  tx: number;
  sales: number;
  items: number;
  // avg is the sales of an average transaction.
  avg: number;
  profit: number;
  last: { date: Ymd; time: string } | null;
}

// userRows: every cashier, with what they sold in the period.
export function userRows(r: Range): UserRow[] {
  const at = indexes(r);
  return cashiers.map((c) => {
    const tx = sumAt(c.tx, at);
    const sales = sumAt(c.sales, at);
    const last = lastAt(c.sales, r);
    return {
      id: c.id,
      name: c.name,
      user: c.user,
      tx,
      sales,
      items: sumAt(c.items, at),
      avg: tx === 0 ? 0 : Math.round(sales / tx),
      profit: sumAt(c.profit, at),
      last: last === null ? null : { date: dayAt(last), time: c.last[last] },
    };
  });
}

const ymdValue = (d: Ymd | null) => (d ? d.year * 10000 + d.month * 100 + d.day : null);
const stateRank: Record<StockState, number> = { expired: 0, low: 1, ok: 2 };

export type ProductKey = 'name' | 'qty' | 'value' | 'profit' | 'margin' | 'stock' | 'last';
export const productKeys: readonly ProductKey[] = ['name', 'qty', 'value', 'profit', 'margin', 'stock', 'last'];

// productValue is what a product column sorts by (the stock column: what
// needs action first, then the number).
export function productValue(r: ProductRow, key: ProductKey): SortValue {
  switch (key) {
    case 'stock':
      return stateRank[r.state] * 1e9 + r.stock;
    case 'last':
      return ymdValue(r.last);
    default:
      return r[key];
  }
}

export type UserKey = 'name' | 'tx' | 'sales' | 'items' | 'avg' | 'profit' | 'last';
export const userKeys: readonly UserKey[] = ['name', 'tx', 'sales', 'items', 'avg', 'profit', 'last'];

export function userValue(r: UserRow, key: UserKey): SortValue {
  if (key === 'last') return r.last ? `${ymdValue(r.last.date)} ${r.last.time}` : null;
  return r[key];
}

export const searchProduct = textMatch<ProductRow>((r) => [r.name, r.sku]);
export const searchUser = textMatch<UserRow>((r) => [r.name, r.id]);

// sortedRows sorts rows as the table does: by the given column and direction.
export function sortedRows<T, K extends string>(
  rows: readonly T[],
  sort: SortState<K> | null,
  value: (row: T, key: K) => SortValue,
): T[] {
  return sortRows(rows, sort, value);
}
