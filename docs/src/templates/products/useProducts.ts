import { useState } from 'react';
import { makeSku } from './checks';
import { type Product, startProducts, today } from './data';
import { type ProductForm, wholeNumber } from './form';

// The example's medicines, kept in memory. An app sends each change to its
// server; the short wait stands for that request, so Save shows its spinner
// and locks the form.

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// productOf turns the saved form into the medicine's fields. A new medicine
// takes its opening stock and that batch's expiry; an edited one keeps its
// stock (stock work changes it, not this page).
export function productOf(f: ProductForm, sku: string, old?: Product): Product {
  const quantity = wholeNumber(f.quantity) ?? 0;
  return {
    sku,
    name: f.name.trim(),
    category: f.category,
    barcode: f.barcode.trim(),
    units: f.units.map((u, i) => ({ name: u.name.trim(), contains: i === 0 ? 1 : (wholeNumber(u.contains) ?? 1), price: u.price ?? 0 })),
    stock: old ? old.stock : quantity,
    expiry: old ? old.expiry : quantity > 0 ? f.expiry : null,
    maker: f.maker,
    supplier: f.supplier,
    buyPrice: f.buyPrice ?? 0,
    rx: f.rx,
    printLabel: f.printLabel,
    note: f.note.trim(),
    photo: f.photo,
    status: old?.status ?? 'active',
  };
}

export function useProducts() {
  const [list, setList] = useState<Product[]>(startProducts);

  // add saves a new medicine at the top of the list; an empty SKU is made
  // from its name.
  const add = async (f: ProductForm): Promise<Product> => {
    await wait(700);
    const sku = f.sku.trim().toUpperCase() || makeSku(f.name, list.map((p) => p.sku));
    const made = productOf(f, sku);
    setList((all) => [made, ...all]);
    return made;
  };

  const update = async (sku: string, f: ProductForm): Promise<Product> => {
    await wait(700);
    const old = list.find((p) => p.sku === sku);
    if (!old) throw new Error(`no medicine ${sku}`);
    const changed = productOf(f, f.sku.trim().toUpperCase() || sku, old);
    setList((all) => all.map((p) => (p.sku === sku ? changed : p)));
    return changed;
  };

  const archive = async (sku: string) => {
    await wait(500);
    setList((all) => all.map((p) => (p.sku === sku ? { ...p, status: 'archived' } : p)));
  };

  // today is the example's clock; an app uses the real one.
  return { today, list, add, update, archive };
}

export type ProductStore = ReturnType<typeof useProducts>;
