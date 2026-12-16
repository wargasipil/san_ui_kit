import { addDays, compareYmd, type Ymd } from '@wargasipil/san-ui-kit';
import { supplierOf, ymd } from './data';
import { type BuyOrder, linesFor, orderedQty, poNo } from './orders';

// The made-up POs of this year (shared by the Purchase orders and Suppliers
// examples): the recent ones written out, the older ones made from each
// supplier's yearly count and sum, a draft and three cancelled ones.

const d = (month: number, day: number, year = 2026): Ymd => ymd(year, month, day);
const people = ['Bayu', 'Rina'];
const warehouses = ['depan', 'depan', 'belakang', 'bekasi'];
// The last day anything is dated (the Suppliers example's clock).
const lastDay = d(12, 13);
const earliest = (a: Ymd, b: Ymd) => (compareYmd(a, b) <= 0 ? a : b);

interface Spec {
  no: string;
  created: Ymd;
  items: number;
  total: number;
  // received is the day all goods came in; left out while open.
  received?: Ymd;
  // paid: what was paid of it (left out: all of it, once received).
  paid?: number;
}

// What each supplier was sold this year: the number of POs and their sum,
// and the latest POs written out. The older ones, from January to October,
// are made from these numbers (olderOrders).
const plans: Record<string, { count: number; total: number; recent: Spec[] }> = {
  'PEM-001': {
    count: 38,
    total: 186_400_000,
    recent: [
      { no: 'PO-2612-021', created: d(12, 12), items: 9, total: 6_150_000 },
      { no: 'PO-2612-018', created: d(12, 11), items: 3, total: 5_400_000 },
      { no: 'PO-2612-014', created: d(12, 8), received: d(12, 10), items: 12, total: 4_870_000 },
      { no: 'PO-2611-021', created: d(11, 16), received: d(11, 18), items: 10, total: 5_150_000 },
      { no: 'PO-2611-009', created: d(11, 7), received: d(11, 10), items: 14, total: 8_420_000, paid: 0 },
    ],
  },
  'PEM-002': {
    count: 21,
    total: 74_900_000,
    recent: [
      { no: 'PO-2612-016', created: d(12, 10), items: 5, total: 2_760_000 },
      { no: 'PO-2611-028', created: d(11, 18), received: d(11, 20), items: 8, total: 4_680_000, paid: 2_340_000 },
      { no: 'PO-2611-012', created: d(11, 7), received: d(11, 9), items: 6, total: 3_110_000 },
    ],
  },
  'PEM-003': {
    count: 12,
    total: 28_600_000,
    recent: [
      { no: 'PO-2612-007', created: d(12, 2), received: d(12, 4), items: 4, total: 1_950_000 },
      { no: 'PO-2611-019', created: d(11, 13), received: d(11, 15), items: 5, total: 2_400_000 },
    ],
  },
  'PEM-004': {
    count: 15,
    total: 52_300_000,
    recent: [
      { no: 'PO-2612-020', created: d(12, 12), items: 6, total: 3_420_000 },
      { no: 'PO-2611-033', created: d(11, 24), received: d(11, 26), items: 7, total: 4_180_000 },
    ],
  },
  'PEM-005': { count: 2, total: 3_100_000, recent: [] },
};

// orderOf makes a sent PO from its spec: the lines, a receipt of all goods
// when it came in, and the payments (all of it a week after the goods came,
// unless `paid` says otherwise).
function orderOf(supplier: string, s: Spec, n: number): BuyOrder {
  const lines = linesFor(s.total, s.items, n).map((l) => ({ ...l, received: s.received ? l.qty : 0 }));
  const by = people[n % people.length];
  const o: BuyOrder = {
    no: s.no,
    supplier,
    warehouse: warehouses[n % warehouses.length],
    created: s.created,
    createdBy: by,
    sent: s.created,
    cancelled: false,
    lines,
    receipts: [],
    payments: [],
  };
  if (!s.received) return o;
  o.receipts = [{ day: s.received, by, invoice: `F-${String(81000 + n * 37).slice(-5)}`, items: lines.length, qty: orderedQty(o) }];
  const paid = s.paid ?? s.total;
  if (paid > 0) {
    const day = earliest(addDays(s.received, Math.min(7, supplierOf(supplier).termDays)), lastDay);
    o.payments = [{ day, amount: paid, account: n % 3 === 0 ? 'safe' : 'ops', by: 'Rina' }];
  }
  return o;
}

const first = d(1, 5);
const span = 296; // 5 January to 28 October

// olderOrders makes a supplier's POs from January to October: spread over
// the months, received two days after ordering and paid, adding up with the
// recent ones to the plan's count and sum.
function olderOrders(code: string, s: number): BuyOrder[] {
  const plan = plans[code];
  const n = plan.count - plan.recent.length;
  if (n <= 0) return [];
  const left = plan.total - plan.recent.reduce((a, r) => a + r.total, 0);
  const base = left / n;
  const perMonth = new Map<number, number>();
  const out: BuyOrder[] = [];
  let done = 0;
  for (let i = 0; i < n; i++) {
    const created = addDays(first, n === 1 ? 0 : Math.round((i * span) / (n - 1)));
    const k = perMonth.get(created.month) ?? 0;
    perMonth.set(created.month, k + 1);
    const factor = 0.7 + ((i * 37 + s * 11) % 61) / 100;
    const total = i === n - 1 ? left - done : Math.round((base * factor) / 10_000) * 10_000;
    done += total;
    const no = poNo(created, k * 5 + s + 40);
    out.push(orderOf(code, { no, created, received: addDays(created, 2), items: 5 + ((i * 7 + s) % 11), total }, i * 7 + s));
  }
  return out;
}

const AMX = 'AMX-500';
const PCT = 'PCT-500';
const OMP = 'OMP-020';

// The PO of the mockups, part received: the amoxicillin came in full, 20 of
// the 50 boxes of paracetamol, no omeprazole yet. Its omeprazole costs more
// than the price agreed with this supplier.
function partOrder(): BuyOrder {
  return {
    no: 'PO-2612-018',
    supplier: 'PEM-001',
    warehouse: 'depan',
    created: d(12, 11),
    createdBy: 'Bayu',
    sent: d(12, 11),
    cancelled: false,
    lines: [
      { sku: AMX, unit: 'box', qty: 30, received: 30, price: 78_000 },
      { sku: PCT, unit: 'box', qty: 50, received: 20, price: 42_000 },
      { sku: OMP, unit: 'box', qty: 10, received: 0, price: 96_000 },
    ],
    receipts: [{ day: d(12, 13), by: 'Bayu', invoice: 'F-88213', items: 2, qty: 50 }],
    payments: [],
  };
}

// A draft not sent yet, and three cancelled POs.
function extraOrders(): BuyOrder[] {
  const draft: BuyOrder = {
    no: 'PO-2612-022',
    supplier: 'PEM-003',
    warehouse: 'belakang',
    created: d(12, 14),
    createdBy: 'Bayu',
    sent: null,
    cancelled: false,
    lines: [
      { sku: 'CTM-004', unit: 'box', qty: 20, received: 0, price: 8_200 },
      { sku: 'PVI-030', unit: 'bottle', qty: 10, received: 0, price: 14_000 },
      { sku: 'GEN-005', unit: 'tube', qty: 12, received: 0, price: 11_000 },
    ],
    receipts: [],
    payments: [],
  };
  const cancelled = (supplier: string, s: Spec, n: number) => ({ ...orderOf(supplier, s, n), cancelled: true });
  return [
    draft,
    cancelled('PEM-003', { no: 'PO-2612-003', created: d(12, 1), items: 4, total: 1_250_000 }, 3),
    cancelled('PEM-004', { no: 'PO-2611-025', created: d(11, 20), items: 3, total: 960_000 }, 5),
    cancelled('PEM-002', { no: 'PO-2610-011', created: d(10, 8), items: 5, total: 2_180_000 }, 8),
  ];
}

// startBuyOrders are every PO of this year: per supplier the recent ones,
// then the older ones newest first; then the draft and the cancelled ones.
export function startBuyOrders(): BuyOrder[] {
  const codes = Object.keys(plans);
  return [
    ...codes.flatMap((code, s) => [
      ...plans[code].recent.map((r, i) => (r.no === 'PO-2612-018' ? partOrder() : orderOf(code, r, 100 + s * 10 + i))),
      ...olderOrders(code, s + 1).reverse(),
    ]),
    ...extraOrders(),
  ];
}
