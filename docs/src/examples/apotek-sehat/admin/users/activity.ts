import { addDays, compareYmd, fromIsoDate, isoDate, type Ymd } from '@wargasipil/san-ui-kit';
import { can, type Right } from './access';
import { now, startUsers, type User } from './data';

// The staff's recent actions (a user's Activity tab), made from a small plan
// per person with a fixed seed, so every run shows the same rows. Each
// action needs a right of the person's role (a cashier sells, but gives no
// discount), and the last sign-in is the user's own lastSignIn. An app reads
// its audit log from its server instead.

export type ActivityKind = 'signIn' | 'sale' | 'discount' | 'receive' | 'priceChange' | 'report';

// kindRight is the right an action needs; null for signing in.
export const kindRight: Record<ActivityKind, Right | null> = {
  signIn: null,
  sale: 'sell',
  discount: 'discount',
  receive: 'receivePO',
  priceChange: 'editMedicine',
  report: 'finance',
};

export interface Activity {
  id: string;
  user: string;
  // at is the local time, "2026-12-13T09:41".
  at: string;
  kind: ActivityKind;
  // ref is the receipt, order or month the action was on.
  ref?: string;
  // name is the device (sign in), the supplier (receive) or the medicine
  // (price change).
  name?: string;
  amount?: number;
  pct?: number;
  from?: number;
  to?: number;
}

interface Plan {
  user: string;
  first: Ymd;
  // start is the usual sign-in time in minutes after midnight; hours the shift.
  start: number;
  hours: number;
  device: string;
  sales: [number, number];
  // extra adds the role's other actions of a day (after the sign-in).
  extra?(d: Ymd, rand: () => number, add: (kind: ActivityKind, fields: Partial<Activity>) => void): void;
}

const suppliers = ['Rimba Sehat Farma', 'Bening Medika Distribusi', 'Nusa Pelangi Grosir'];
// poRef is a purchase order's number: "PO-2612-005" (year, month, number).
const poRef = (d: Ymd, no: number) =>
  `PO-${String(d.year).slice(2)}${String(d.month).padStart(2, '0')}-${String(no).padStart(3, '0')}`;

const medicines: [string, number][] = [
  ['Paracetamol 500 mg', 12000],
  ['Vitamin C 500 mg', 25000],
  ['Obat batuk sirup 100 ml', 18500],
  ['Kasa steril 10 x 10', 9000],
  ['Minyak kayu putih 60 ml', 21000],
];

const plans: Plan[] = [
  {
    user: 'U-01',
    first: { year: 2026, month: 12, day: 1 },
    start: 7 * 60 + 55,
    hours: 3,
    device: 'Laptop kantor',
    sales: [0, 2],
    extra(d, rand, add) {
      if (d.day === 1) add('report', { ref: '2026-11' });
      if (rand() > 0.6) {
        const [name, price] = medicines[Math.floor(rand() * medicines.length)];
        add('priceChange', { name, from: price, to: price + 500 * (1 + Math.floor(rand() * 4)) });
      }
    },
  },
  {
    user: 'U-02',
    first: { year: 2026, month: 12, day: 1 },
    start: 9 * 60 + 35,
    hours: 5.5,
    device: 'Komputer kasir 1',
    sales: [8, 12],
  },
  { user: 'U-03', first: { year: 2026, month: 12, day: 1 }, start: 14 * 60, hours: 7, device: 'Komputer kasir 2', sales: [8, 12] },
  {
    user: 'U-04',
    first: { year: 2026, month: 12, day: 1 },
    start: 8 * 60 + 5,
    hours: 8,
    device: 'Tablet apotek',
    sales: [2, 4],
    extra(d, _rand, add) {
      if (d.day % 3 === 2) add('receive', { ref: poRef(d, d.day), name: suppliers[d.day % suppliers.length] });
    },
  },
  {
    user: 'U-05',
    first: { year: 2026, month: 9, day: 21 },
    start: 8 * 60 + 30,
    hours: 8,
    device: 'Laptop gudang',
    sales: [0, 1],
    extra(d, rand, add) {
      const [name, price] = medicines[(d.day + 2) % medicines.length];
      add('priceChange', { name, from: price, to: price + 1000 });
      if (rand() > 0.5) add('receive', { ref: poRef(d, d.day + 40), name: suppliers[d.day % 3] });
    },
  },
];

// seeded gives the same row of random numbers in 0..1 on every run.
function seeded(seed: number): () => number {
  let s = seed;
  return () => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return s / 2147483648;
  };
}

const hm = (minutes: number) => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
const minutesOf = (at: string) => Number(at.slice(11, 13)) * 60 + Number(at.slice(14, 16));

function planActivity(p: Plan, u: User, seed: number): Activity[] {
  const rand = seeded(seed);
  const out: Activity[] = [];
  const last = u.lastSignIn!;
  const lastDay = fromIsoDate(last.slice(0, 10))!;
  for (let d = p.first; compareYmd(d, lastDay) <= 0; d = addDays(d, 1)) {
    const isLast = compareYmd(d, lastDay) === 0;
    const signIn = isLast ? minutesOf(last) : p.start + Math.floor(rand() * 16) - 8;
    // The shift ends after its hours, or at the example's clock.
    const end = isLast && last.startsWith(now.slice(0, 10)) ? minutesOf(now) - 5 : signIn + p.hours * 60;
    const day = isoDate(d);
    const at = (m: number) => `${day}T${hm(Math.min(m, end))}`;
    out.push({ id: '', user: u.id, at: at(signIn), kind: 'signIn', name: p.device });
    let clock = signIn + 4;
    const add = (kind: ActivityKind, fields: Partial<Activity>) => {
      clock += 3 + Math.floor(rand() * 9);
      out.push({ id: '', user: u.id, at: at(clock), kind, ...fields });
    };
    p.extra?.(d, rand, add);
    const sales = p.sales[0] + Math.floor(rand() * (p.sales[1] - p.sales[0] + 1));
    const gap = Math.max(5, Math.floor((end - clock) / (sales + 1)));
    for (let i = 0; i < sales; i++) {
      clock += Math.floor(gap * (0.5 + rand() * 0.5));
      const ref = `J-${day.slice(2).replace(/-/g, '')}-${u.id.slice(2)}${String(i + 1).padStart(2, '0')}`;
      out.push({ id: '', user: u.id, at: at(clock), kind: 'sale', ref, amount: 15000 + 500 * Math.floor(rand() * 400) });
      if (can(u.role, 'discount') && rand() > 0.75) add('discount', { ref, pct: rand() > 0.5 ? 10 : 5 });
    }
  }
  return out;
}

// activityOf makes every user's actions, newest first, each with its own id.
export function activityOf(users: readonly User[] = startUsers): Activity[] {
  const all = plans.flatMap((p, i) => {
    const u = users.find((x) => x.id === p.user);
    return u?.lastSignIn ? planActivity(p, u, 7 + i * 101) : [];
  });
  return all
    .sort((a, b) => (a.at === b.at ? 0 : a.at > b.at ? -1 : 1))
    .map((a, i) => ({ ...a, id: `A-${String(all.length - i).padStart(4, '0')}` }));
}

export const startActivity = activityOf();

// monthSales are a user's sales in the month of a day: how many and their total.
export function monthSales(list: readonly Activity[], user: string, day: Ymd) {
  const month = isoDate(day).slice(0, 7);
  const sales = list.filter((a) => a.user === user && a.kind === 'sale' && a.at.startsWith(month));
  return { count: sales.length, total: sales.reduce((sum, a) => sum + (a.amount ?? 0), 0) };
}
