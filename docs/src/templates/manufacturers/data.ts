import { addDays, todayOf, type Ymd } from '@wargasipil/san-ui-kit';

// Fake data of the shop's manufacturers and the medicines they make. An app
// loads them from its server. Every name, phone number and address is made up.

export type MfStatus = 'active' | 'archived';

export interface Manufacturer {
  code: string;
  name: string;
  phone: string;
  email: string;
  // address ends with the city after its last comma: "Jl. ..., Jakarta Timur".
  address: string;
  note: string;
  status: MfStatus;
  added: Ymd;
  // addedBy is a person's name, or null for the shop's owner.
  addedBy: string | null;
  // medicineCount is how many medicines name this manufacturer.
  medicineCount: number;
}

const today = todayOf();
const day = (n: number): Ymd => addDays(today, n);

export const startManufacturers: Manufacturer[] = [
  {
    code: 'PAB-001',
    name: 'Kimia Sehat Nusantara',
    phone: '021 489 2210',
    email: 'order@kimiasehat.co.id',
    address: 'Jl. Raya Bekasi Km 21, Jakarta Timur',
    note: 'Prinsipal: distributor wilayah Jawa Barat',
    status: 'active',
    added: { year: 2025, month: 3, day: 14 },
    addedBy: null,
    medicineCount: 84,
  },
  {
    code: 'PAB-002',
    name: 'Farma Nusantara',
    phone: '022 731 0045',
    email: 'cs@farmanusantara.id',
    address: 'Jl. Soekarno-Hatta 118, Bandung',
    note: '',
    status: 'active',
    added: { year: 2025, month: 3, day: 14 },
    addedBy: null,
    medicineCount: 61,
  },
  {
    code: 'PAB-003',
    name: 'Medika Abadi',
    phone: '031 556 9031',
    email: '',
    address: 'Jl. Rungkut Industri 7, Surabaya',
    note: '',
    status: 'active',
    added: { year: 2025, month: 6, day: 2 },
    addedBy: 'Rina',
    medicineCount: 37,
  },
  {
    code: 'PAB-004',
    name: 'Sinar Bio Lab',
    phone: '024 845 1177',
    email: 'info@sinarbio.id',
    address: 'Jl. Gatot Subroto 40, Semarang',
    note: '',
    status: 'active',
    added: { year: 2025, month: 9, day: 21 },
    addedBy: 'Rina',
    medicineCount: 22,
  },
  {
    code: 'PAB-005',
    name: 'Prima Husada Lestari',
    phone: '0274 512 330',
    email: 'admin@primahusada.id',
    address: 'Jl. Magelang Km 9, Yogyakarta',
    note: 'Tidak memasok lagi sejak 2026',
    status: 'archived',
    added: { year: 2025, month: 4, day: 7 },
    addedBy: null,
    medicineCount: 9,
  },
];

// cityOf is the part of an address after its last comma ("Jakarta Timur").
export function cityOf(address: string): string {
  const parts = address.split(',');
  return parts.length > 1 ? parts[parts.length - 1].trim() : '';
}

// initialsOf is the logo's text: the first letters of the first two words ("KS").
export function initialsOf(name: string): string {
  const words = name.trim().split(/\s+/).filter(Boolean);
  return words
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');
}

export interface Medicine {
  sku: string;
  name: string;
  price: number;
  // stock is the ready stock in the base unit; 0 is out of stock.
  stock: number;
  archived: boolean;
}

// LOW_STOCK: below this a medicine is low on stock (amber).
export const LOW_STOCK = 20;

// The first medicines of Kimia Sehat Nusantara; the rest are made from `bases` below.
const named: Omit<Medicine, 'archived'>[] = [
  { sku: 'AMX-500', name: 'Amoxicillin 500 mg', price: 2500, stock: 320 },
  { sku: 'PCT-500', name: 'Paracetamol 500 mg', price: 1200, stock: 1240 },
  { sku: 'OMP-020', name: 'Omeprazole 20 mg', price: 3200, stock: 12 },
  { sku: 'CTM-004', name: 'CTM 4 mg', price: 300, stock: 600 },
  { sku: 'IBU-400', name: 'Ibuprofen 400 mg', price: 1000, stock: 0 },
];

const bases: [string, string, number[]][] = [
  ['Cetirizine', 'CTZ', [5, 10]],
  ['Loratadine', 'LRT', [5, 10]],
  ['Metformin', 'MTF', [500, 850]],
  ['Amlodipine', 'AML', [5, 10]],
  ['Simvastatin', 'SIM', [10, 20]],
  ['Captopril', 'CAP', [12.5, 25]],
  ['Ranitidine', 'RNT', [150, 300]],
  ['Asam mefenamat', 'MEF', [250, 500]],
  ['Dexamethasone', 'DEX', [0.5, 0.75]],
  ['Ambroxol', 'AMB', [15, 30]],
  ['Ciprofloxacin', 'CIP', [250, 500]],
  ['Cefadroxil', 'CFD', [250, 500]],
  ['Metronidazole', 'MTZ', [250, 500]],
  ['Domperidone', 'DOM', [5, 10]],
  ['Loperamide', 'LOP', [1, 2]],
  ['Allopurinol', 'ALP', [100, 300]],
  ['Glibenclamide', 'GLB', [2.5, 5]],
  ['Salbutamol', 'SAL', [2, 4]],
  ['Vitamin C', 'VTC', [50, 250]],
  ['Asam folat', 'FOL', [0.4, 1]],
  ['Furosemide', 'FUR', [20, 40]],
  ['Lansoprazole', 'LNS', [15, 30]],
  ['Diclofenac', 'DCF', [25, 50]],
  ['Erythromycin', 'ERY', [250, 500]],
  ['Bisoprolol', 'BSP', [2.5, 5]],
  ['Clopidogrel', 'CLP', [75, 150]],
  ['Mebendazole', 'MBZ', [100, 500]],
  ['Piroxicam', 'PRX', [10, 20]],
  ['Nifedipine', 'NFD', [10, 20]],
  ['Ketoconazole', 'KTC', [100, 200]],
  ['Prednisone', 'PRD', [5, 10]],
  ['Thiamphenicol', 'THM', [250, 500]],
  ['Acyclovir', 'ACV', [200, 400]],
  ['Hyoscine', 'HYS', [10, 20]],
  ['Betahistine', 'BTH', [6, 12]],
  ['Propranolol', 'PRP', [10, 40]],
  ['Theophylline', 'THP', [150, 300]],
  ['Fluconazole', 'FLC', [50, 150]],
  ['Gemfibrozil', 'GMF', [300, 600]],
  ['Isosorbide', 'ISD', [5, 10]],
];

const skuNumber = (mg: number) => String(Math.round(mg * 10) / 10).replace('.', '').padStart(3, '0');

const cache = new Map<string, Medicine[]>();

// medicinesOf gives a manufacturer's medicines, always the same for one code.
// About 1 in 6.5 is archived (the last ones), and of the active ones about 1
// in 9 is out of stock and 1 in 9 low: Kimia Sehat Nusantara's 84 are 71
// active and 13 archived, 63 in stock and 8 low.
export function medicinesOf(m: Pick<Manufacturer, 'code' | 'medicineCount'>): Medicine[] {
  const hit = cache.get(`${m.code}:${m.medicineCount}`);
  if (hit) return hit;
  const n = m.medicineCount;
  const archived = Math.round((n * 13) / 84);
  const active = n - archived;
  const outs = Math.round((active * 8) / 71);
  const lows = Math.round((active * 8) / 71);
  const shift = Number(m.code.replace(/\D/g, '')) || 0;
  const made = bases.flatMap(([name, prefix, mgs]) =>
    mgs.map((mg) => ({ sku: `${prefix}-${skuNumber(mg)}`, name: `${name} ${String(mg).replace('.', ',')} mg` })),
  );
  const first = m.code === 'PAB-001' ? named : [];
  const rows: Medicine[] = [];
  for (let i = 0; i < n; i++) {
    const base: Partial<Medicine> & { sku: string; name: string } =
      i < first.length ? first[i] : made[(i - first.length + shift * 7) % made.length];
    const isArchived = i >= active;
    // The 5th row (Ibuprofen) is out and the 3rd (Omeprazole) low, then every 9th after them.
    const isOut = !isArchived && (i - 4) % 9 === 0 && Math.floor((i - 4) / 9) < outs;
    const isLow = !isArchived && (i - 2) % 9 === 0 && Math.floor((i - 2) / 9) < lows;
    const plain = base.stock ?? 40 + ((i * 37 + shift * 11) % 460);
    const low = plain < LOW_STOCK ? plain : 5 + (i % 14);
    const stock = isArchived || isOut ? 0 : isLow ? low : Math.max(plain, LOW_STOCK);
    const price = base.price ?? 300 + ((i * 431 + shift * 97) % 48) * 100;
    rows.push({ sku: base.sku, name: base.name, price, stock, archived: isArchived });
  }
  cache.set(`${m.code}:${m.medicineCount}`, rows);
  return rows;
}

export interface MedicineCounts {
  total: number;
  active: number;
  archived: number;
  // inStock: active medicines with stock; low: those of them under LOW_STOCK.
  inStock: number;
  low: number;
}

// countsOf sums up a manufacturer's medicines for the summary tiles.
export function countsOf(m: Pick<Manufacturer, 'code' | 'medicineCount'>): MedicineCounts {
  const meds = medicinesOf(m);
  const active = meds.filter((x) => !x.archived);
  const inStock = active.filter((x) => x.stock !== 0);
  return {
    total: meds.length,
    active: active.length,
    archived: meds.length - active.length,
    inStock: inStock.length,
    low: inStock.filter((x) => (x.stock < LOW_STOCK)).length,
  };
}

export interface Restock {
  date: Ymd;
  product: string;
  qty: number;
  unit: 'capsule' | 'tablet' | 'bottle';
}

// lastRestockOf is the newest restock of the manufacturer's medicines.
export function lastRestockOf(m: Pick<Manufacturer, 'code' | 'medicineCount'>): Restock | null {
  const meds = medicinesOf(m).filter((x) => !x.archived);
  if (meds.length === 0) return null;
  const n = Number(m.code.replace(/\D/g, '')) || 1;
  return { date: day(-11 * n), product: meds[0].name, qty: 300 / Math.min(n, 3), unit: n === 1 ? 'capsule' : 'tablet' };
}
