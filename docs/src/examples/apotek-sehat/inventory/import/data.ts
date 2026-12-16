import { buySuppliers } from '../../shared/buying/data';
import { startWarehouses } from '../../shared/stock/data';
import type { ImportKind } from './kinds';

// The records the shop has before an import: a few of each kind, with the
// same medicine codes (PCT-500, AMX-500, ...), warehouses and suppliers as
// the other pharmacy examples. Every name, phone and price is made up.

// Values are a record's cells by field id, as text (the way a file has them).
export type Values = Partial<Record<string, string>>;

// Rec is one record; mark says what the last import did to it.
export interface Rec {
  values: Values;
  mark?: 'new' | 'update';
}

export type Records = Record<ImportKind, Rec[]>;

const products: [string, string, string, number][] = [
  ['PCT-500', 'Paracetamol 500 mg', 'strip', 5000],
  ['AMX-500', 'Amoxicillin 500 mg', 'strip', 12000],
  ['OMP-020', 'Omeprazole 20 mg', 'box', 24000],
  ['CTM-004', 'CTM 4 mg', 'strip', 1500],
  ['PVI-030', 'Povidone iodine 30 ml', 'botol', 18000],
  ['VTC-500', 'Vitamin C 500 mg', 'botol', 28000],
  ['AML-005', 'Amlodipine 5 mg', 'strip', 7500],
  ['MET-500', 'Metformin 500 mg', 'strip', 6000],
  ['IBU-400', 'Ibuprofen 400 mg', 'strip', 6500],
  ['CFX-500', 'Cefadroxil 500 mg', 'box', 21000],
  ['LOR-010', 'Loratadine 10 mg', 'strip', 8000],
  ['SLB-002', 'Salbutamol 2 mg', 'strip', 5500],
];

// warehouseIds are the shop's warehouses (depan, belakang, bekasi).
export const warehouseIds = startWarehouses.map((w) => w.id);

export function startRecords(): Records {
  return {
    products: products.map(([sku, name, unit, price]) => ({ values: { sku, name, unit, price: String(price) } })),
    stock: [
      { values: { sku: 'PCT-500', warehouse: 'depan', qty: '140', batch: 'P2611-03', expiry: '2027-11-30' } },
      { values: { sku: 'AMX-500', warehouse: 'depan', qty: '32', batch: 'A2608-01', expiry: '2027-08-31' } },
      { values: { sku: 'AMX-500', warehouse: 'belakang', qty: '80', batch: 'A2608-01', expiry: '2027-08-31' } },
    ],
    customers: [
      { values: { phone: '0812-3456-7801', name: 'Budi Santosa', email: 'budi@contoh.id' } },
      { values: { phone: '0813-2222-4410', name: 'Siti Rahma' } },
      { values: { phone: '0857-9001-2234', name: 'Klinik Pratama Melati', email: 'admin@melati.contoh.id' } },
    ],
    suppliers: buySuppliers.map((s) => ({ values: { code: s.code, name: s.name, terms: String(s.termDays) } })),
  };
}
