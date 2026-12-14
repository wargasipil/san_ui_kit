import type { Vars, Ymd } from '@wargasipil/san-ui-kit';
import { compareYmd } from '@wargasipil/san-ui-kit';
import type { Product } from './data';
import { type ProductForm, type SectionId, wholeNumber } from './form';
import type { ProdKey } from './messages';

// The checks of the add / edit medicine page, answered next to each field
// in the user's language (an app's server checks the same again):
// - Information: a name and a category; the SKU and barcode, when typed,
//   used by no other medicine; a barcode is 8 to 14 digits.
// - Units & prices: every row named once, a price on every row, each bigger
//   unit holding at least 2 of the one before, and never cheaper than that
//   many of the one before ("Cheaper than 10 × tablet: check again").
// - Opening stock: optional; a quantity needs its batch and a future expiry.

export interface FieldError {
  key: ProdKey;
  vars?: Vars;
}

// FormErrors maps a field to its answer: 'name', 'sku', 'category',
// 'barcode', 'unit.<key>.name' / '.contains' / '.price', 'quantity',
// 'batch', 'expiry'.
export type FormErrors = Record<string, FieldError>;

const sectionOfField: Record<string, SectionId> = {
  name: 'info',
  sku: 'info',
  category: 'info',
  barcode: 'info',
  quantity: 'stock',
  batch: 'stock',
  expiry: 'stock',
};

export const sectionOf = (field: string): SectionId => (field.startsWith('unit.') ? 'units' : (sectionOfField[field] ?? 'labels'));

// errorsIn counts a section's answers, for the section list ("· 1 error").
export function errorsIn(errors: FormErrors, section: SectionId): number {
  return Object.keys(errors).filter((f) => sectionOf(f) === section).length;
}

const same = (a: string, b: string) => a.trim().localeCompare(b.trim(), 'id', { sensitivity: 'base' }) === 0;

export function checkForm(f: ProductForm, list: readonly Product[], today: Ymd, editing?: string): FormErrors {
  const errors: FormErrors = {};
  const others = list.filter((p) => p.status === 'active' && p.sku !== editing);
  if (f.name.trim() === '') errors.name = { key: 'prod.err.nameRequired' };
  else if (others.some((p) => same(p.name, f.name))) errors.name = { key: 'prod.err.nameTaken' };
  if (f.sku.trim() !== '' && others.some((p) => same(p.sku, f.sku))) errors.sku = { key: 'prod.err.skuTaken' };
  if (f.category === '') errors.category = { key: 'prod.err.categoryRequired' };
  const barcode = f.barcode.trim();
  if (barcode !== '' && !/^\d{8,14}$/.test(barcode)) errors.barcode = { key: 'prod.err.barcodeDigits' };
  else if (barcode !== '' && others.some((p) => p.barcode === barcode)) errors.barcode = { key: 'prod.err.barcodeTaken' };
  Object.assign(errors, checkUnits(f));
  Object.assign(errors, checkStock(f, today));
  return errors;
}

// checkUnits checks the rows of "Units & prices" (see the top).
export function checkUnits(f: ProductForm): FormErrors {
  const errors: FormErrors = {};
  f.units.forEach((u, i) => {
    const at = `unit.${u.key}`;
    if (u.name.trim() === '') errors[`${at}.name`] = { key: 'prod.err.unitRequired' };
    else if (f.units.slice(0, i).some((v) => same(v.name, u.name))) errors[`${at}.name`] = { key: 'prod.err.unitTwice' };
    if (u.price === null || u.price <= 0) {
      errors[`${at}.price`] = { key: 'prod.err.priceRequired' };
    }
    if (i === 0) return;
    const n = wholeNumber(u.contains);
    if (n === null || 2 > n) {
      errors[`${at}.contains`] = { key: 'prod.err.contains' };
      return;
    }
    const prev = f.units[i - 1];
    const floor = cheapestPrice(n, prev.price);
    if (u.price !== null && u.price > 0 && floor !== null && floor > u.price) {
      errors[`${at}.price`] = { key: 'prod.err.cheaper', vars: { n, unit: prev.name.trim().toLocaleLowerCase('id') } };
    }
  });
  return errors;
}

// cheapestPrice is the least a unit holding n of the one before may cost:
// n times that unit's price (null while that price is missing).
export function cheapestPrice(n: number, prevPrice: number | null): number | null {
  return prevPrice === null || prevPrice <= 0 ? null : n * prevPrice;
}

function checkStock(f: ProductForm, today: Ymd): FormErrors {
  const errors: FormErrors = {};
  if (f.quantity.trim() === '') return errors;
  const n = wholeNumber(f.quantity);
  if (n === null || n === 0) {
    errors.quantity = { key: 'prod.err.quantity' };
    return errors;
  }
  if (f.batch.trim() === '') errors.batch = { key: 'prod.err.batchRequired' };
  if (!f.expiry) errors.expiry = { key: 'prod.err.expiryRequired' };
  else if (compareYmd(f.expiry, today) <= 0) errors.expiry = { key: 'prod.err.expiryPast' };
  return errors;
}

// makeSku makes the SKU of a medicine saved without one: the first three
// letters of its name and its first number ("Cetirizine 10 mg" ->
// CET-010), then -2, -3... while that one is taken.
export function makeSku(name: string, taken: readonly string[]): string {
  const letters = (name.match(/[A-Za-z]/g) ?? []).join('').slice(0, 3).toUpperCase().padEnd(3, 'X');
  const number = /\d+/.exec(name)?.[0] ?? '1';
  const base = `${letters}-${number.padStart(3, '0')}`;
  const used = new Set(taken.map((s) => s.toUpperCase()));
  if (!used.has(base)) return base;
  let i = 2;
  while (used.has(`${base}-${i}`)) i += 1;
  return `${base}-${i}`;
}
