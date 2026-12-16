import type { Hm, Ymd } from '@wargasipil/san-ui-kit';

// The made-up pharmacy behind the selling examples (cashier, orders,
// prescriptions): its clock, its cashier on shift, its medicines and its
// customers. An app loads all of it from its server. Every name, code,
// phone number and doctor here is made up.

// The examples' clock: Monday 14 December 2026, 19:20.
export const today: Ymd = { year: 2026, month: 12, day: 14 };
export const now: Hm = { hour: 19, minute: 20 };

// The cashier on shift and the warehouse sales take stock from.
export const cashier = { name: 'Dewi', shift: '08:00' };
export const warehouse = 'Gudang depan';

export type Unit = 'strip' | 'bottle' | 'box' | 'sachet' | 'tube';
export type Form = 'tablet' | 'capsule' | 'ml' | 'g' | 'piece';
export type Allergen = 'penicillin' | 'sulfa' | 'nsaid';

export interface Medicine {
  sku: string;
  barcode: string;
  name: string;
  unit: Unit;
  // contains is how much of `form` one unit holds (10 tablets, 60 ml).
  contains: number;
  form: Form;
  price: number;
  stock: number;
  // rx: sold only with a doctor's prescription.
  rx: boolean;
  // tier is the bulk price from `min` units on.
  tier?: { min: number; price: number };
  // allergen is the group a customer can be allergic to.
  allergen?: Allergen;
}

const med = (m: Omit<Medicine, 'rx'> & { rx?: boolean }): Medicine => ({ rx: false, ...m });

export const catalog: Medicine[] = [
  med({ sku: 'PCT-500', barcode: '8990001000011', name: 'Paracetamol 500 mg', unit: 'strip', contains: 10, form: 'tablet', price: 4500, stock: 140 }),
  med({ sku: 'AMX-500', barcode: '8990001000028', name: 'Amoxicillin 500 mg', unit: 'strip', contains: 10, form: 'capsule', price: 25000, stock: 32, rx: true, allergen: 'penicillin' }),
  med({ sku: 'AMX-S125', barcode: '8990001000035', name: 'Amoxicillin sirup 125 mg/5 ml', unit: 'bottle', contains: 60, form: 'ml', price: 18500, stock: 8, rx: true, allergen: 'penicillin' }),
  med({ sku: 'AML-005', barcode: '8990001000042', name: 'Amlodipine 5 mg', unit: 'strip', contains: 10, form: 'tablet', price: 9000, stock: 120, rx: true, tier: { min: 5, price: 8200 } }),
  med({ sku: 'VTC-500', barcode: '8990001000059', name: 'Vitamin C 500 mg', unit: 'bottle', contains: 30, form: 'tablet', price: 32000, stock: 18, tier: { min: 3, price: 30000 } }),
  med({ sku: 'MET-500', barcode: '8990001000066', name: 'Metformin 500 mg', unit: 'strip', contains: 10, form: 'tablet', price: 7500, stock: 90, rx: true }),
  med({ sku: 'CTM-004', barcode: '8990001000073', name: 'CTM 4 mg', unit: 'strip', contains: 10, form: 'tablet', price: 2000, stock: 60 }),
  med({ sku: 'OMP-020', barcode: '8990001000080', name: 'Omeprazole 20 mg', unit: 'box', contains: 30, form: 'capsule', price: 38000, stock: 24, rx: true }),
  med({ sku: 'PVI-030', barcode: '8990001000097', name: 'Povidone iodine 30 ml', unit: 'bottle', contains: 30, form: 'ml', price: 18500, stock: 25 }),
  med({ sku: 'IBU-400', barcode: '8990001000103', name: 'Ibuprofen 400 mg', unit: 'strip', contains: 10, form: 'tablet', price: 6000, stock: 70, allergen: 'nsaid' }),
  med({ sku: 'ORS-200', barcode: '8990001000110', name: 'Oralit 200 ml', unit: 'sachet', contains: 1, form: 'piece', price: 2500, stock: 200 }),
  med({ sku: 'KYP-060', barcode: '8990001000127', name: 'Minyak kayu putih 60 ml', unit: 'bottle', contains: 60, form: 'ml', price: 21000, stock: 40 }),
  med({ sku: 'CFX-500', barcode: '8990001000134', name: 'Cefadroxil 500 mg', unit: 'strip', contains: 10, form: 'capsule', price: 22000, stock: 30, rx: true }),
  med({ sku: 'SLB-002', barcode: '8990001000141', name: 'Salbutamol 2 mg', unit: 'strip', contains: 10, form: 'tablet', price: 5000, stock: 50, rx: true }),
  med({ sku: 'LOR-010', barcode: '8990001000158', name: 'Loratadine 10 mg', unit: 'strip', contains: 10, form: 'tablet', price: 8000, stock: 45 }),
  med({ sku: 'COT-480', barcode: '8990001000165', name: 'Kotrimoksazol 480 mg', unit: 'strip', contains: 10, form: 'tablet', price: 6500, stock: 35, rx: true, allergen: 'sulfa' }),
  med({ sku: 'GEN-005', barcode: '8990001000172', name: 'Salep gentamisin 5 g', unit: 'tube', contains: 5, form: 'g', price: 14000, stock: 20, rx: true }),
];

// frequent are the medicines shown before anything is typed ("Often sold").
export const frequent = ['PCT-500', 'AMX-500', 'VTC-500', 'ORS-200', 'CTM-004'];

export function medicineOf(sku: string): Medicine {
  const m = catalog.find((c) => c.sku === sku);
  if (!m) throw new Error(`unknown medicine ${sku}`);
  return m;
}

export interface Customer {
  id: string;
  name: string;
  phone: string;
  // bpjs: the customer has the national health insurance.
  bpjs: boolean;
  allergy: Allergen | null;
  age: number | null;
  weight: number | null;
  // termDays: a business that may pay later (credit sale), in days.
  termDays: number | null;
}

const person = (c: Partial<Customer> & Pick<Customer, 'id' | 'name' | 'phone'>): Customer => ({
  bpjs: false,
  allergy: null,
  age: null,
  weight: null,
  termDays: null,
  ...c,
});

export const customers: Customer[] = [
  person({ id: 'P-001', name: 'Siti Rahmawati', phone: '0812 3345 7781', bpjs: true, allergy: 'penicillin', age: 54, weight: 62 }),
  person({ id: 'P-002', name: 'Budi Santoso', phone: '0813 2201 4410', age: 41, weight: 70 }),
  person({ id: 'P-003', name: 'Ani Wulandari', phone: '0857 1122 9034', bpjs: true, allergy: 'sulfa', age: 33, weight: 51 }),
  person({ id: 'P-004', name: 'Klinik Mitra Sehat', phone: '021 7788 1200', termDays: 30 }),
  person({ id: 'P-005', name: 'Rudi Hartono', phone: '0821 5566 7788', age: 67, weight: 74 }),
  person({ id: 'P-006', name: 'Maya Lestari', phone: '0878 9012 3344', allergy: 'nsaid', age: 29, weight: 55 }),
];

export function customerOf(id: string | null | undefined): Customer | undefined {
  return id ? customers.find((c) => c.id === id) : undefined;
}

// initials are the two letters of a name's avatar ("SR").
export const initials = (name: string) =>
  name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? '')
    .join('');
