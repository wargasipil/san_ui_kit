import { addDays, compareYmd, type Ymd } from '@wargasipil/san-ui-kit';
import { type Agreement, type BuyUnit, buyCatalog, inForce, startAgreements } from '../../shared/buying/data';
import type { PurchaseOrder } from './data';

// Fake data of the Medicines & prices tab: the medicines the shop buys from a
// supplier, with the last price paid and the day of that purchase, and the
// price agreed with the supplier (the Price agreements example's). The
// medicines of the newest received PO were bought on its day. Made up.

export interface BoughtMedicine {
  sku: string;
  name: string;
  // price is the last buy price of one unit.
  price: number;
  unit: BuyUnit;
  last: Ymd;
}

// How many medicines each supplier sells the shop.
const counts: Record<string, number> = { 'PEM-001': 46, 'PEM-002': 31, 'PEM-003': 18, 'PEM-004': 24, 'PEM-005': 9 };

const bases: [string, string, number[]][] = [
  ['Paracetamol', 'PCT', [500, 650]],
  ['Amoxicillin', 'AMX', [250, 500]],
  ['Amlodipine', 'AML', [5, 10]],
  ['Metformin', 'MET', [500, 850]],
  ['Omeprazole', 'OMP', [20, 40]],
  ['Cetirizine', 'CTZ', [5, 10]],
  ['Ibuprofen', 'IBU', [200, 400]],
  ['Simvastatin', 'SIM', [10, 20]],
  ['Captopril', 'CAP', [12.5, 25]],
  ['Asam mefenamat', 'MEF', [250, 500]],
  ['Ambroxol', 'AMB', [15, 30]],
  ['Ciprofloxacin', 'CIP', [250, 500]],
  ['Cefadroxil', 'CFX', [250, 500]],
  ['Loratadine', 'LOR', [5, 10]],
  ['Lansoprazole', 'LNS', [15, 30]],
  ['Domperidone', 'DOM', [5, 10]],
  ['Allopurinol', 'ALP', [100, 300]],
  ['Glibenclamide', 'GLB', [2.5, 5]],
  ['Salbutamol', 'SLB', [2, 4]],
  ['Vitamin C', 'VTC', [50, 250]],
  ['Furosemide', 'FUR', [20, 40]],
  ['Diclofenac', 'DCF', [25, 50]],
  ['Bisoprolol', 'BSP', [2.5, 5]],
  ['Mebendazole', 'MBZ', [100, 500]],
  ['Dexamethasone', 'DEX', [0.5, 0.75]],
];

const made = bases.flatMap(([name, prefix, mgs]) =>
  mgs.map((mg) => ({
    sku: `${prefix}-${String(Math.round(mg * 10) / 10).replace('.', '').padStart(3, '0')}`,
    name: `${name} ${String(mg).replace('.', ',')} mg`,
  })),
);

// lastReceived is the newest received PO of a supplier (its last restock).
export function lastReceived(orders: readonly PurchaseOrder[], code: string): PurchaseOrder | undefined {
  return orders
    .filter((o) => o.supplier === code && o.received !== null)
    .sort((a, b) => compareYmd(b.received!, a.received!))[0];
}

// medicinesOf gives a supplier's medicines, always the same for one code; the
// first ones (as many as the last PO held) were bought on its day.
export function medicinesOf(code: string, orders: readonly PurchaseOrder[]): BoughtMedicine[] {
  const n = counts[code] ?? 0;
  const s = Number(code.replace(/\D/g, '')) || 0;
  const last = lastReceived(orders, code);
  const lastDay = last?.received ?? { year: 2026, month: 10, day: 1 };
  const fresh = last?.items ?? 0;
  return Array.from({ length: n }, (_, i) => {
    const base = made[(i + s * 9) % made.length];
    // A medicine of the shop's buying list has its last price there (per box,
    // bottle or tube); the others are priced per strip.
    const known = buyCatalog.find((m) => m.sku === base.sku);
    const price = known ? known.price : 1_500 + ((i * 431 + s * 97) % 60) * 500;
    const unit: BuyUnit = known ? known.units[0] : 'strip';
    return { ...base, price, unit, last: i < fresh ? lastDay : addDays(lastDay, -(3 + ((i * 13 + s * 5) % 80))) };
  });
}

const agreements = startAgreements();

// agreedOf is the price agreement in force with a supplier for a medicine
// (matched by SKU), if there is one.
export const agreedOf = (code: string, sku: string): Agreement | undefined =>
  agreements.find((a) => a.supplier === code && a.sku === sku && inForce(a));
