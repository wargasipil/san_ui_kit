import { toCsv } from './csv';
import { type FieldId, type ImportKind, kindSpecs } from './kinds';

// The example's built-in files: the sample behind "Use the sample file" (so
// the dialog can be tried, and screenshotted, without a file of one's own)
// and the template behind "Download template". The header is written in the
// page's language (names); the reader accepts either language's header.

type Row = Partial<Record<FieldId, string>>;

// The 40 new medicines of the products sample: ten bases in four strengths.
const bases: [string, string][] = [
  ['Cetirizine', 'CTZ'],
  ['Domperidone', 'DOM'],
  ['Allopurinol', 'ALP'],
  ['Simvastatin', 'SIM'],
  ['Captopril', 'CAP'],
  ['Asam mefenamat', 'MEF'],
  ['Ciprofloxacin', 'CIP'],
  ['Lansoprazole', 'LNS'],
  ['Bisoprolol', 'BSP'],
  ['Mebendazole', 'MBZ'],
];
const strengths = [10, 25, 50, 100];

const newMedicines: Row[] = bases.flatMap(([name, code], i) =>
  strengths.map((s, j) => ({
    sku: `${code}-${String(s).padStart(3, '0')}`,
    name: `${name} ${s} mg`,
    unit: 'strip',
    price: String(2000 + (i * 4 + j) * 450),
  })),
);

// The products sample has 52 rows like the mockup: 40 new, 8 updates (two
// with a new price first) and 4 wrong (a price that is not a number, an empty
// SKU, an unknown unit, a SKU twice in the file).
const productRows: Row[] = [
  { sku: 'PCT-500', name: 'Paracetamol 500 mg', unit: 'strip', price: '7000' },
  { sku: 'AMX-500', name: 'Amoxicillin 500 mg', unit: 'strip', price: '13000' },
  { sku: 'OMP-020', name: 'Omeprazole 20 mg', unit: 'box', price: '9.5OO' },
  { sku: '', name: 'Vitamin C 500 mg', unit: 'botol', price: '24000' },
  ...newMedicines.slice(0, 20),
  { sku: 'CTM-004', name: 'CTM 4 mg', unit: 'strip', price: '1500' },
  { sku: 'PVI-030', name: 'Povidone iodine 30 ml', unit: 'botol', price: '19000' },
  { sku: 'VTC-500', name: 'Vitamin C 500 mg', unit: 'botol', price: '28000' },
  { sku: 'AML-005', name: 'Amlodipine 5 mg', unit: 'strip', price: '7500' },
  { sku: 'IBU-400', name: 'Ibuprofen 400 mg', unit: 'pcs', price: '6500' },
  ...newMedicines.slice(20),
  { sku: 'MET-500', name: 'Metformin 500 mg', unit: 'strip', price: '6000' },
  { sku: 'LOR-010', name: 'Loratadine 10 mg', unit: 'strip', price: '8500' },
  { sku: 'CTZ-010', name: 'Cetirizine 10 mg', unit: 'strip', price: '2100' },
];

const samples: Record<ImportKind, Row[]> = {
  products: productRows,
  stock: [
    { sku: 'PCT-500', warehouse: 'depan', qty: '150', batch: 'P2611-03', expiry: '2027-11-30' },
    { sku: 'AMX-500', warehouse: 'belakang', qty: '60', batch: 'A2608-01', expiry: '2027-08-31' },
    { sku: 'OMP-020', warehouse: 'depan', qty: '24', batch: 'O2705-02', expiry: '2027-05-31' },
    { sku: 'CTM-004', warehouse: 'depan', qty: '200', batch: 'C2612-01', expiry: '2028-12-31' },
    { sku: 'PVI-030', warehouse: 'bekasi', qty: '12', batch: 'V2703-04', expiry: '2027-03-31' },
    { sku: 'XYZ-999', warehouse: 'depan', qty: '5' },
    { sku: 'VTC-500', warehouse: 'gudang-utama', qty: '10' },
    { sku: 'IBU-400', warehouse: 'depan', qty: 'dua puluh' },
    { sku: 'CTM-004', warehouse: 'depan', qty: '50' },
  ],
  customers: [
    { phone: '0812-3456-7801', name: 'Budi Santosa', email: 'budi@contoh.id', address: 'Jl. Kenanga 4, Depok' },
    { phone: '0811-7000-1212', name: 'Wulan Sari' },
    { phone: '0819-4455-0098', name: 'Agus Pranoto', email: 'agus@contoh.id' },
    { phone: '0856-1100-2233', name: 'Klinik Sehat Bersama', email: 'klinik@contoh.id' },
    { phone: '12ab', name: 'Dian Lestari' },
    { phone: '0838-5544-6677', name: '' },
    { phone: '0811-7000-1212', name: 'Wulan S.' },
  ],
  suppliers: [
    { code: 'PEM-001', name: 'Rimba Sehat Farma', phone: '021-555-0101', terms: '45' },
    { code: 'PEM-006', name: 'Tirta Husada Niaga', phone: '021-555-0166', terms: '30' },
    { code: 'PEM-007', name: 'Sinar Pagi Medika', terms: '14' },
    { code: 'PEM-008', name: 'Cahaya Lestari Farma', terms: 'tiga puluh' },
    { code: '', name: 'Bumi Hijau Distribusi', terms: '30' },
  ],
};

// Two rows of each kind for the template ("it already has examples").
const templates: Record<ImportKind, Row[]> = {
  products: [
    { sku: 'PCT-500', name: 'Paracetamol 500 mg', unit: 'strip', price: '5000', category: 'Analgesik' },
    { sku: 'NEW-001', name: 'Nama obat baru', unit: 'box', price: '12000' },
  ],
  stock: [{ sku: 'PCT-500', warehouse: 'depan', qty: '140', batch: 'P2611-03', expiry: '2027-11-30' }],
  customers: [{ phone: '0812-0000-0000', name: 'Nama pelanggan', email: 'nama@contoh.id' }],
  suppliers: [{ code: 'PEM-009', name: 'Nama pemasok', phone: '021-000-0000', terms: '30' }],
};

const csvOf = (kind: ImportKind, rows: Row[], names: Record<FieldId, string>) => {
  const fields = kindSpecs[kind].fields.map((f) => f.id);
  return toCsv(
    fields.map((f) => names[f]),
    rows.map((r) => fields.map((f) => r[f] ?? '')),
  );
};

export const sampleCsv = (kind: ImportKind, names: Record<FieldId, string>) => csvOf(kind, samples[kind], names);
export const templateCsv = (kind: ImportKind, names: Record<FieldId, string>) => csvOf(kind, templates[kind], names);
