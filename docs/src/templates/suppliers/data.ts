import { addDays, type Ymd } from '@wargasipil/san-ui-kit';

// Fake data of the shop's suppliers: who they are, the purchase orders (PO)
// sent to them this year, and the medicines bought from them. An app loads
// all of it from its server. Every company, bank, phone number, address and
// amount here is made up.

export type SupStatus = 'active' | 'archived';

export interface Supplier {
  code: string;
  name: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  // termDays is how many days after receiving the goods a bill is due.
  termDays: number;
  bank: string;
  accountNo: string;
  holder: string;
  status: SupStatus;
  added: Ymd;
  // addedBy is a person's name, or null for the shop's owner.
  addedBy: string | null;
}

// A PO is 'sent' (ordered, not received yet: an open PO), 'received' (its
// bill is then due after the supplier's terms) or 'cancelled'.
export type PoStatus = 'sent' | 'received' | 'cancelled';

export interface PurchaseOrder {
  no: string;
  supplier: string;
  ordered: Ymd;
  received: Ymd | null;
  // items is how many different medicines the PO holds.
  items: number;
  total: number;
  status: PoStatus;
}

// The example's clock: the page shows the shop on Sunday 13 December 2026.
export const today: Ymd = { year: 2026, month: 12, day: 13 };
const d = (month: number, day: number, year = 2026): Ymd => ({ year, month, day });

export const startSuppliers: Supplier[] = [
  {
    code: 'PEM-001',
    name: 'Rimba Sehat Farma',
    phone: '021 566 1020',
    email: 'order@rimbasehat.example',
    address: 'Jl. Kenari Raya 88',
    city: 'Jakarta Barat',
    termDays: 30,
    bank: 'Bank Nusantara',
    accountNo: '0098 7712 3300',
    holder: 'PT Rimba Sehat Farma',
    status: 'active',
    added: d(3, 14, 2025),
    addedBy: null,
  },
  {
    code: 'PEM-002',
    name: 'Bening Medika Distribusi',
    phone: '021 889 3311',
    email: 'sales@beningmedika.example',
    address: 'Jl. Cempaka Industri 12',
    city: 'Bekasi',
    termDays: 30,
    bank: 'Bank Sejahtera',
    accountNo: '1203 4455 0917',
    holder: 'PT Bening Medika Distribusi',
    status: 'active',
    added: d(3, 14, 2025),
    addedBy: null,
  },
  {
    code: 'PEM-003',
    name: 'Nusa Pelangi Grosir',
    phone: '021 775 0042',
    email: '',
    address: 'Jl. Margonda Lama 7',
    city: 'Depok',
    termDays: 14,
    bank: 'Bank Nusantara',
    accountNo: '0071 3390 2264',
    holder: 'CV Nusa Pelangi',
    status: 'active',
    added: d(6, 2, 2025),
    addedBy: 'Rina',
  },
  {
    code: 'PEM-004',
    name: 'Pelita Embun Farmasi',
    phone: '021 553 9087',
    email: 'cs@pelitaembun.example',
    address: 'Jl. Teratai Barat 40',
    city: 'Tangerang',
    termDays: 45,
    bank: 'Bank Sejahtera',
    accountNo: '1188 0042 7731',
    holder: 'PT Pelita Embun Farmasi',
    status: 'active',
    added: d(9, 21, 2025),
    addedBy: 'Rina',
  },
  {
    code: 'PEM-005',
    name: 'Karya Ombak Medika',
    phone: '0251 834 120',
    email: 'admin@karyaombak.example',
    address: 'Jl. Pajajaran 9',
    city: 'Bogor',
    termDays: 30,
    bank: 'Bank Nusantara',
    accountNo: '0065 1209 8840',
    holder: 'CV Karya Ombak Medika',
    status: 'archived',
    added: d(4, 7, 2025),
    addedBy: null,
  },
];

type Recent = Omit<PurchaseOrder, 'supplier' | 'status' | 'received'> & { received?: Ymd };

// What each supplier was sold this year: the number of POs and their sum,
// and the latest POs written out (the ones the pages talk about). The older
// POs, from January to October, are made from these numbers below.
const plans: Record<string, { count: number; total: number; recent: Recent[] }> = {
  'PEM-001': {
    count: 38,
    total: 186_400_000,
    recent: [
      { no: 'PO-2612-021', ordered: d(12, 12), items: 9, total: 6_150_000 },
      { no: 'PO-2612-018', ordered: d(12, 11), items: 7, total: 3_980_000 },
      { no: 'PO-2612-014', ordered: d(12, 8), received: d(12, 10), items: 12, total: 4_870_000 },
      { no: 'PO-2611-021', ordered: d(11, 16), received: d(11, 18), items: 10, total: 5_150_000 },
      { no: 'PO-2611-009', ordered: d(11, 7), received: d(11, 10), items: 14, total: 8_420_000 },
    ],
  },
  'PEM-002': {
    count: 21,
    total: 74_900_000,
    recent: [
      { no: 'PO-2612-016', ordered: d(12, 10), items: 5, total: 2_760_000 },
      { no: 'PO-2611-028', ordered: d(11, 18), received: d(11, 20), items: 8, total: 4_680_000 },
      { no: 'PO-2611-012', ordered: d(11, 7), received: d(11, 9), items: 6, total: 3_110_000 },
    ],
  },
  'PEM-003': {
    count: 12,
    total: 28_600_000,
    recent: [
      { no: 'PO-2612-007', ordered: d(12, 2), received: d(12, 4), items: 4, total: 1_950_000 },
      { no: 'PO-2611-019', ordered: d(11, 13), received: d(11, 15), items: 5, total: 2_400_000 },
    ],
  },
  'PEM-004': {
    count: 15,
    total: 52_300_000,
    recent: [
      { no: 'PO-2612-020', ordered: d(12, 12), items: 6, total: 3_420_000 },
      { no: 'PO-2611-033', ordered: d(11, 24), received: d(11, 26), items: 7, total: 4_180_000 },
    ],
  },
  'PEM-005': { count: 2, total: 3_100_000, recent: [] },
};

// What is still owed at the start, by PO: everything else is paid in full.
// Rimba Sehat Farma's PO-2611-009 is 3 days past due; Bening Medika paid
// half of PO-2611-028, due on 20 December.
export const startPaid: Record<string, number> = { 'PO-2611-009': 0, 'PO-2611-028': 2_340_000 };

const first = d(1, 5);
const span = 296; // 5 January to 28 October

// olderOrders makes a supplier's POs from January to October: spread over
// the months, received two days after ordering, adding up with the recent
// ones to the plan's count and sum.
function olderOrders(code: string, s: number): PurchaseOrder[] {
  const plan = plans[code];
  const n = plan.count - plan.recent.length;
  if (n <= 0) return [];
  const left = plan.total - plan.recent.reduce((sum, r) => sum + r.total, 0);
  const base = left / n;
  const perMonth = new Map<number, number>();
  const out: PurchaseOrder[] = [];
  let sum = 0;
  for (let i = 0; i < n; i++) {
    const ordered = addDays(first, n === 1 ? 0 : Math.round((i * span) / (n - 1)));
    const k = perMonth.get(ordered.month) ?? 0;
    perMonth.set(ordered.month, k + 1);
    const factor = 0.7 + ((i * 37 + s * 11) % 61) / 100;
    const total = i === n - 1 ? left - sum : Math.round((base * factor) / 10_000) * 10_000;
    sum += total;
    const no = `PO-26${String(ordered.month).padStart(2, '0')}-${String(k * 5 + s + 40).padStart(3, '0')}`;
    out.push({ no, supplier: code, ordered, received: addDays(ordered, 2), items: 5 + ((i * 7 + s) % 11), total, status: 'received' });
  }
  return out;
}

// startOrders are every supplier's POs of this year, newest first.
export const startOrders: PurchaseOrder[] = startSuppliers.flatMap((sup, s) => [
  ...plans[sup.code].recent.map(
    (r): PurchaseOrder => ({ ...r, supplier: sup.code, received: r.received ?? null, status: r.received ? 'received' : 'sent' }),
  ),
  ...olderOrders(sup.code, s + 1).reverse(),
]);

export interface PayAccount {
  id: string;
  name: string;
}

// The shop's accounts a bill can be paid from (the Cash & bank example's).
export const payAccounts: PayAccount[] = [
  { id: 'ops', name: 'Nusantara operasional' },
  { id: 'safe', name: 'Brankas' },
  { id: 'drawer', name: 'Laci kasir 1' },
  { id: 'wallet', name: 'Dompet Kita Merchant' },
];
