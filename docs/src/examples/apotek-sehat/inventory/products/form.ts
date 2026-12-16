import type { Ymd } from '@wargasipil/san-ui-kit';
import type { FormErrors } from './checks';
import { needsRx } from './choices';
import type { Product } from './data';

// The add / edit medicine form's values (guidelines section 6, "Creating
// things", rule 5): one object for the whole page, so the unit rows can grow
// and shrink. The checks are in checks.ts.

// UnitLine is one row of "Units & prices". The first row is the base unit
// (its `contains` stays empty); every later row holds `contains` of the row
// before it. key keeps React's rows apart while rows are removed.
export interface UnitLine {
  key: number;
  name: string;
  contains: string;
  price: number | null;
}

export interface ProductForm {
  photo: string | null;
  name: string;
  // sku may stay empty: one is made from the name (makeSku).
  sku: string;
  // category is a sub-category's id; '' until one is chosen.
  category: string;
  barcode: string;
  units: UnitLine[];
  // The opening stock, all optional: a quantity in the base unit needs its
  // warehouse, batch and expiry date.
  warehouse: string;
  quantity: string;
  batch: string;
  expiry: Ymd | null;
  maker: string;
  supplier: string;
  buyPrice: number | null;
  // rx follows the category until the user flips the switch (rxSet).
  rx: boolean;
  rxSet: boolean;
  printLabel: boolean;
  note: string;
}

export const sections = ['info', 'units', 'stock', 'makers', 'labels'] as const;
export type SectionId = (typeof sections)[number];

const line = (key: number, name: string, contains: string, price: number | null): UnitLine => ({ key, name, contains, price });

// emptyForm starts a new medicine: one base row, the main warehouse, labels on.
export function emptyForm(): ProductForm {
  return {
    photo: null,
    name: '',
    sku: '',
    category: '',
    barcode: '',
    units: [line(1, '', '', null)],
    warehouse: 'GDG-1',
    quantity: '',
    batch: '',
    expiry: null,
    maker: '',
    supplier: '',
    buyPrice: null,
    rx: false,
    rxSet: false,
    printLabel: true,
    note: '',
  };
}

// formOf fills the edit page from a medicine. The opening stock stays
// empty: stock that exists already is changed by stock work, not here.
export function formOf(p: Product): ProductForm {
  return {
    ...emptyForm(),
    photo: p.photo,
    name: p.name,
    sku: p.sku,
    category: p.category,
    barcode: p.barcode,
    units: p.units.map((u, i) => line(i + 1, u.name, i === 0 ? '' : String(u.contains), u.price)),
    maker: p.maker,
    supplier: p.supplier,
    buyPrice: p.buyPrice,
    rx: p.rx,
    rxSet: p.rx !== needsRx(p.category),
    printLabel: p.printLabel,
    note: p.note,
  };
}

// withCategory picks a category; the prescription switch follows it unless
// the user set the switch himself.
export function withCategory(f: ProductForm, category: string): ProductForm {
  return { ...f, category, rx: f.rxSet ? f.rx : needsRx(category) };
}

// addUnit adds an empty row at the end; removeUnit takes one out (never the base).
export function addUnit(f: ProductForm): ProductForm {
  const key = Math.max(...f.units.map((u) => u.key)) + 1;
  return { ...f, units: [...f.units, line(key, '', '', null)] };
}

export function removeUnit(f: ProductForm, key: number): ProductForm {
  if (f.units[0]?.key === key) return f;
  return { ...f, units: f.units.filter((u) => u.key !== key) };
}

export function changeUnit(f: ProductForm, key: number, change: Partial<Omit<UnitLine, 'key'>>): ProductForm {
  return { ...f, units: f.units.map((u) => (u.key === key ? { ...u, ...change } : u)) };
}

// sameForm: nothing changed since the page opened (the save bar's note).
export const sameForm = (a: ProductForm, b: ProductForm) => JSON.stringify(a) === JSON.stringify(b);

// wholeNumber reads a typed count ("10", "1.000"): null when it is not one.
export function wholeNumber(text: string): number | null {
  const plain = text.trim().replace(/[.\s]/g, '');
  return /^\d+$/.test(plain) ? Number(plain) : null;
}

// SectionProps are what every section of the page gets: the whole form, a
// way to change it and the checks' answers.
export interface SectionProps {
  form: ProductForm;
  onChange(next: ProductForm): void;
  errors: FormErrors;
}
