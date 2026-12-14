import { addDays, type Ymd } from '@wargasipil/san-ui-kit';

// Fake data of the shop's customers: who they are, their purchases of the
// last twelve months, their prescriptions and what they still owe. An app
// loads all of it from its server. Every name, number, doctor and address
// here is made up.

export type CustStatus = 'active' | 'archived';

export interface Customer {
  id: string;
  name: string;
  phone: string;
  // bpjs is the 13-digit national health insurance number; npwp the 15- or
  // 16-digit tax number. Both are stored as digits only, '' when none.
  bpjs: string;
  npwp: string;
  address: string;
  note: string;
  status: CustStatus;
  added: Ymd;
  // addedBy is who added the customer ("Kasir Tika").
  addedBy: string;
  // routine are the medicines bought again and again; returnDays how often.
  routine: string[];
  returnDays: number | null;
}

export type PayMethod = 'cash' | 'qris' | 'transfer' | 'credit';

export interface Receipt {
  no: string;
  customer: string;
  // at is the local time, "2026-12-06T10:42".
  at: string;
  items: string[];
  total: number;
  pay: PayMethod;
}

export interface Prescription {
  no: string;
  customer: string;
  date: Ymd;
  doctor: string;
  status: 'active' | 'done';
}

// The example's clock: the page shows the shop on Sunday 13 December 2026.
export const today: Ymd = { year: 2026, month: 12, day: 13 };
const d = (month: number, day: number, year = 2026): Ymd => ({ year, month, day });

const person = (c: Partial<Customer> & Pick<Customer, 'id' | 'name' | 'phone'>): Customer => ({
  bpjs: '',
  npwp: '',
  address: '',
  note: '',
  status: 'active',
  added: d(3, 3, 2025),
  addedBy: 'Kasir Tika',
  routine: [],
  returnDays: null,
  ...c,
});

export const startCustomers: Customer[] = [
  person({
    id: 'C-0001',
    name: 'Laras Pratiwi',
    phone: '0812 3345 7781',
    bpjs: '0001234567890',
    address: 'Jl. Melati 12, Depok',
    note: 'Alergi penisilin',
    routine: ['Amlodipine 5 mg', 'Metformin 500 mg'],
    returnDays: 30,
  }),
  person({ id: 'C-0002', name: 'Bima Saputra', phone: '0813 1100 2290', address: 'Jl. Kenanga 4, Depok', added: d(8, 19, 2026) }),
  person({
    id: 'C-0003',
    name: 'Klinik Kenanga Sehat',
    phone: '021 8877 6655',
    npwp: '012345678901000',
    address: 'Jl. Raya Cibubur 21, Jakarta Timur',
    note: 'Bayar tempo 30 hari',
    added: d(5, 12, 2025),
    addedBy: 'Rina',
  }),
  person({ id: 'C-0004', name: 'Wulan Anggraeni', phone: '0857 4412 9001', bpjs: '0002876543210', added: d(9, 9, 2026) }),
  person({
    id: 'C-0005',
    name: 'Yusuf Ramadhan',
    phone: '0819 2200 4411',
    bpjs: '0003555012345',
    npwp: '3276012345670001',
    address: 'Jl. Anggrek 3, Bogor',
    routine: ['Bisoprolol 2,5 mg'],
    returnDays: 30,
    added: d(1, 20, 2026),
  }),
  person({ id: 'C-0006', name: 'Sinta Maharani', phone: '0878 5512 3300', bpjs: '0004119988776', added: d(7, 7, 2025) }),
  person({ id: 'C-0007', name: 'Rudi Kurniawan', phone: '0812 9090 1122', added: d(6, 2, 2026) }),
  person({ id: 'C-0008', name: 'Tono Prasetya', phone: '0813 7766 5544', status: 'archived', added: d(4, 4, 2025) }),
];

type Own = Omit<Receipt, 'customer'>;

// What each customer bought in the last twelve months: the number of
// receipts and their sum, the newest receipts written out (credit ones are
// still owed). The older receipts are made from these numbers below.
const plans: Record<string, { count: number; total: number; every: number; recent: Own[] }> = {
  'C-0001': {
    count: 14,
    total: 1_240_000,
    every: 26,
    recent: [{ no: 'S-2612-0412', at: '2026-12-06T10:42', items: ['Amlodipine 5 mg', 'Metformin 500 mg'], total: 96_000, pay: 'cash' }],
  },
  'C-0002': {
    count: 5,
    total: 486_000,
    every: 23,
    recent: [{ no: 'S-2612-0466', at: '2026-12-13T09:15', items: ['Paracetamol 500 mg', 'Vitamin C 50 mg'], total: 38_500, pay: 'qris' }],
  },
  'C-0003': {
    count: 22,
    total: 12_800_000,
    every: 16,
    recent: [
      { no: 'S-2612-0451', at: '2026-12-11T14:20', items: ['Amoxicillin 500 mg', 'Cetirizine 10 mg', 'Ibuprofen 400 mg'], total: 1_400_000, pay: 'credit' },
      { no: 'S-2611-0352', at: '2026-11-28T11:05', items: ['Omeprazole 20 mg', 'Ambroxol 30 mg'], total: 700_000, pay: 'credit' },
    ],
  },
  'C-0004': {
    count: 2,
    total: 210_000,
    every: 40,
    recent: [{ no: 'S-2611-0021', at: '2026-11-02T16:30', items: ['Loratadine 10 mg'], total: 85_000, pay: 'cash' }],
  },
  'C-0005': {
    count: 9,
    total: 1_035_000,
    every: 30,
    recent: [{ no: 'S-2612-0398', at: '2026-12-09T19:02', items: ['Bisoprolol 2,5 mg'], total: 112_000, pay: 'transfer' }],
  },
  'C-0006': {
    count: 7,
    total: 640_000,
    every: 33,
    recent: [
      { no: 'S-2611-0330', at: '2026-11-28T08:50', items: ['Salbutamol 2 mg', 'Vitamin C 50 mg'], total: 64_000, pay: 'qris' },
      { no: 'S-2611-0034', at: '2026-11-03T13:12', items: ['Cefadroxil 500 mg'], total: 150_000, pay: 'credit' },
    ],
  },
  'C-0007': { count: 3, total: 195_000, every: 45, recent: [{ no: 'S-2610-0187', at: '2026-10-15T17:40', items: ['Diclofenac 50 mg'], total: 45_000, pay: 'cash' }] },
  'C-0008': { count: 1, total: 52_000, every: 60, recent: [{ no: 'S-2602-0044', at: '2026-02-11T10:00', items: ['Paracetamol 500 mg'], total: 52_000, pay: 'cash' }] },
};

const shelf = ['Paracetamol 500 mg', 'Vitamin C 50 mg', 'Amlodipine 5 mg', 'Metformin 500 mg', 'Cetirizine 10 mg', 'Antasida doen'];
const methods: PayMethod[] = ['cash', 'qris', 'cash', 'transfer'];

// olderReceipts makes a customer's older receipts: one every `every` days
// back from the oldest recent one, adding up with the recent ones to the
// plan's count and sum.
function olderReceipts(id: string, c: number): Receipt[] {
  const plan = plans[id];
  const n = plan.count - plan.recent.length;
  const left = plan.total - plan.recent.reduce((sum, r) => sum + r.total, 0);
  const oldest = plan.recent[plan.recent.length - 1].at;
  const from: Ymd = { year: Number(oldest.slice(0, 4)), month: Number(oldest.slice(5, 7)), day: Number(oldest.slice(8, 10)) };
  const out: Receipt[] = [];
  let sum = 0;
  for (let i = 0; i < n; i++) {
    const day = addDays(from, -plan.every * (i + 1));
    const factor = 0.75 + ((i * 29 + c * 13) % 51) / 100;
    const total = i === n - 1 ? left - sum : Math.round(((left / n) * factor) / 500) * 500;
    sum += total;
    const yymm = `${String(day.year).slice(2)}${String(day.month).padStart(2, '0')}`;
    const at = `${day.year}-${String(day.month).padStart(2, '0')}-${String(day.day).padStart(2, '0')}T${String(9 + ((i + c) % 10)).padStart(2, '0')}:${String((i * 17 + c * 7) % 60).padStart(2, '0')}`;
    const items = shelf.slice((i + c) % 4, ((i + c) % 4) + 1 + ((i * 3 + c) % 3));
    out.push({ no: `S-${yymm}-${String(c * 100 + i + 500).padStart(4, '0')}`, customer: id, at, items, total, pay: methods[(i + c) % 4] });
  }
  return out;
}

// startReceipts are every customer's receipts, newest first per customer.
export const startReceipts: Receipt[] = startCustomers.flatMap((cust, c) => [
  ...plans[cust.id].recent.map((r) => ({ ...r, customer: cust.id })),
  ...olderReceipts(cust.id, c + 1),
]);

export const startPrescriptions: Prescription[] = [
  { no: 'RSP-2612-004', customer: 'C-0001', date: d(12, 2), doctor: 'dr. Hana Wiratama, Sp.PD', status: 'active' },
  { no: 'RSP-2609-017', customer: 'C-0001', date: d(9, 4), doctor: 'dr. Hana Wiratama, Sp.PD', status: 'done' },
  { no: 'RSP-2606-009', customer: 'C-0001', date: d(6, 10), doctor: 'dr. Bagas Arditya', status: 'done' },
  { no: 'RSP-2612-011', customer: 'C-0005', date: d(12, 9), doctor: 'dr. Maya Kusumadewi, Sp.JP', status: 'active' },
  { no: 'RSP-2608-022', customer: 'C-0005', date: d(8, 14), doctor: 'dr. Maya Kusumadewi, Sp.JP', status: 'done' },
];

// CREDIT_DAYS: a purchase on credit is due this many days later.
export const CREDIT_DAYS = 30;

// What is paid at the start on the receipts bought on credit, by number:
// nothing yet on any of them.
export const startPaid: Record<string, number> = { 'S-2612-0451': 0, 'S-2611-0352': 0, 'S-2611-0034': 0 };

export interface PayAccount {
  id: string;
  name: string;
}

// The shop's accounts money can be received into (the Cash & bank example's).
export const payAccounts: PayAccount[] = [
  { id: 'drawer', name: 'Laci kasir 1' },
  { id: 'ops', name: 'Nusantara operasional' },
  { id: 'qris', name: 'QRIS' },
];
