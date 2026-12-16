import { compareYmd, type Ymd } from '@wargasipil/san-ui-kit';
import { startBuyOrders } from '../../shared/buying/orderData';
import { lastReceipt, paidOf, poStatus, poTotal } from '../../shared/buying/orders';

// Fake data of the shop's suppliers: who they are, the purchase orders (PO)
// sent to them this year with their payments (from the shared buying data,
// the Purchase orders example's), and the accounts bills are paid from. An
// app loads all of it from its server. Every company, bank, phone number,
// address and amount here is made up.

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

// The POs come from the shared buying data (the Purchase orders example
// shows the same ones, so a PO number here opens there). A draft has not
// gone to the supplier and is left out; a PO is 'sent' until all its goods
// came in. The payments are the POs' own.
const shared = startBuyOrders();

export const startOrders: PurchaseOrder[] = shared
  .filter((o) => o.sent !== null)
  .map((o) => {
    const status = poStatus(o);
    const done = status === 'received' || status === 'closed';
    return {
      no: o.no,
      supplier: o.supplier,
      ordered: o.sent!,
      received: done ? lastReceipt(o) : null,
      items: o.lines.length,
      total: poTotal(o),
      status: status === 'cancelled' ? 'cancelled' : done ? 'received' : 'sent',
    };
  });

// What was paid on each received PO (Rimba Sehat Farma's PO-2611-009 is
// unpaid and 3 days past due; Bening Medika paid half of PO-2611-028).
export const startPaid: Record<string, number> = Object.fromEntries(
  shared.filter((o) => startOrders.some((s) => s.no === o.no && s.status === 'received')).map((o) => [o.no, paidOf(o)]),
);

// A payment made to a supplier, on one PO.
export interface SupPayment {
  po: string;
  supplier: string;
  day: Ymd;
  amount: number;
  account: string;
}

// startPayments are the payments made so far, the newest first.
export const startPayments: SupPayment[] = shared
  .flatMap((o) => o.payments.map((p) => ({ po: o.no, supplier: o.supplier, day: p.day, amount: p.amount, account: p.account })))
  .sort((x, y) => compareYmd(y.day, x.day) || y.po.localeCompare(x.po));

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
