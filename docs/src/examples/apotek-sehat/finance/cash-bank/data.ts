import type { Ymd } from '@wargasipil/san-ui-kit';

// The made-up money of the example's shop: its cash drawers, bank accounts
// and digital wallets, and every movement of money in and out of them since
// 1 November 2026. Every bank, wallet, supplier and number here is made up.
// An app reads all of this from its server.

export type AccountType = 'cash' | 'bank' | 'wallet';
export const accountTypes: readonly AccountType[] = ['cash', 'bank', 'wallet'];

export interface Account {
  id: string;
  type: AccountType;
  name: string;
  // provider is the bank or wallet company ("Bank Nusantara"); none for cash.
  provider?: string;
  // number is the full account or phone number; lists show it masked.
  number?: string;
  holder?: string;
  // place says where the cash is kept (a text key's last part: 'shop', 'safe').
  place?: 'shop' | 'safe';
  // settlesTo is the account a wallet pays its takings into, the next day.
  settlesTo?: string;
  // use says what the account is for (a text key's last part).
  use: 'drawer' | 'safe' | 'operations' | 'payroll' | 'qris' | 'wallet';
  // opening is the balance on 1 November 2026, before the movements below.
  opening: number;
  // checked is the last reconciliation (bank, wallet) or cash count: its day
  // and the difference left then.
  checked: { date: Ymd; difference: number };
  status: 'active' | 'archived';
}

// TxnKind says what a movement was; the page words it in the user's language.
export type TxnKind =
  | 'sales' // cash or wallet takings
  | 'settlement' // a wallet's takings paid into the bank
  | 'transferIn'
  | 'transferOut'
  | 'transferFee'
  | 'purchase' // paying a supplier's purchase order
  | 'bankFee'
  | 'salary'
  | 'record' // money in or out written down by hand ("Catat transaksi")
  | 'adjust'; // a difference written down while reconciling

export interface Txn {
  id: string;
  account: string;
  // at is the local time, "2026-12-13T14:05".
  at: string;
  // amount is positive for money in, negative for money out.
  amount: number;
  kind: TxnKind;
  // other is the account on the other side of a transfer or settlement.
  other?: string;
  // party is the supplier or the person paid; ref the document number.
  party?: string;
  ref?: string;
  // count is how many payments a takings line adds up.
  count?: number;
  category?: string;
  note?: string;
  // proof is the name of an attached receipt.
  proof?: string;
}

// The example's clock: the page shows the shop on Sunday 13 December 2026, 15:10.
export const today: Ymd = { year: 2026, month: 12, day: 13 };
export const nowAt = '2026-12-13T15:10';

// The balances the list shows on that day (they add up to Rp 191.345.000).
export const balances: Record<string, number> = {
  drawer: 2450000,
  safe: 15000000,
  ops: 148320000,
  payroll: 21000000,
  qris: 3715000,
  wallet: 860000,
};

type AccountSeed = Omit<Account, 'opening'>;

const seeds: AccountSeed[] = [
  { id: 'drawer', type: 'cash', name: 'Laci kasir 1', place: 'shop', use: 'drawer', checked: { date: today, difference: 0 }, status: 'active' },
  { id: 'safe', type: 'cash', name: 'Brankas', place: 'safe', use: 'safe', checked: { date: { year: 2026, month: 12, day: 7 }, difference: 0 }, status: 'active' },
  {
    id: 'ops',
    type: 'bank',
    name: 'Nusantara operasional',
    provider: 'Bank Nusantara',
    number: '0123 4567 4821',
    holder: 'Apotek Sehat',
    use: 'operations',
    checked: { date: { year: 2026, month: 11, day: 30 }, difference: 0 },
    status: 'active',
  },
  {
    id: 'payroll',
    type: 'bank',
    name: 'Sejahtera gaji',
    provider: 'Bank Sejahtera',
    number: '7788 0012 0193',
    holder: 'Apotek Sehat',
    use: 'payroll',
    checked: { date: { year: 2026, month: 12, day: 10 }, difference: 0 },
    status: 'active',
  },
  {
    id: 'qris',
    type: 'wallet',
    name: 'QRIS',
    provider: 'QRIS',
    number: 'ID1026 1234 5678',
    holder: 'Apotek Sehat',
    settlesTo: 'ops',
    use: 'qris',
    checked: { date: { year: 2026, month: 12, day: 12 }, difference: 0 },
    status: 'active',
  },
  {
    id: 'wallet',
    type: 'wallet',
    name: 'Dompet Kita Merchant',
    provider: 'Dompet Kita',
    number: '0812 3344 7781',
    holder: 'Apotek Sehat',
    use: 'wallet',
    checked: { date: { year: 2026, month: 11, day: 28 }, difference: 0 },
    status: 'active',
  },
];

// A small fixed random source, so the data is the same on every load.
function random(seed: number) {
  let s = seed;
  return (min: number, max: number) => {
    s = (s * 1103515245 + 12345) % 2147483648;
    return min + (s % (max - min + 1));
  };
}

const pad = (n: number) => String(n).padStart(2, '0');
const at = (d: Ymd, hour: number, minute: number) => `${d.year}-${pad(d.month)}-${pad(d.day)}T${pad(hour)}:${pad(minute)}`;
const thousands = (n: number) => Math.round(n / 1000) * 1000;

// The days the data covers: 1 November to 13 December 2026.
function days(): Ymd[] {
  const out: Ymd[] = [];
  for (let d = 1; d <= 30; d++) out.push({ year: 2026, month: 11, day: d });
  for (let d = 1; d <= today.day; d++) out.push({ year: 2026, month: 12, day: d });
  return out;
}

const suppliers = ['Farma Jaya', 'Medika Prima', 'Sinar Farma'];

// makeTxns writes the shop's six weeks of money: cash takings in the drawer
// moved to the safe each night, the safe deposited at the bank every few
// days, QRIS takings paid into the bank the next morning, supplier payments,
// salaries, bank fees. Transfers show on both accounts.
function makeTxns(): Txn[] {
  const r = random(20261213);
  const out: Omit<Txn, 'id'>[] = [];
  const move = (from: string, to: string, when: string, amount: number, kind: 'transfer' | 'settlement' = 'transfer') => {
    out.push({ account: from, at: when, amount: -amount, kind: kind === 'transfer' ? 'transferOut' : 'settlement', other: to });
    out.push({ account: to, at: when, amount, kind: kind === 'transfer' ? 'transferIn' : 'settlement', other: from });
  };
  let qrisYesterday = 0;
  let walletTakings = 0;
  days().forEach((d, i) => {
    const isToday = d.month === today.month && d.day === today.day;
    // QRIS takings of yesterday reach the bank at 06:00.
    if (qrisYesterday > 0) move('qris', 'ops', at(d, 6, 0), qrisYesterday, 'settlement');
    // Cash takings: one line per shift; the evening shift goes to the safe.
    const morning = thousands(r(900, 1500) * 1000);
    out.push({ account: 'drawer', at: at(d, 14, 0), amount: isToday ? 1230000 : morning, kind: 'sales', count: r(18, 40) });
    if (!isToday) {
      const evening = thousands(r(700, 1400) * 1000);
      out.push({ account: 'drawer', at: at(d, 21, 0), amount: evening, kind: 'sales', count: r(15, 35) });
      move('drawer', 'safe', at(d, 21, 30), morning + evening);
    }
    // QRIS: hourly batches of payments; today until 15:00.
    let qris = 0;
    for (let h = 8; h <= (isToday ? 14 : 21); h++) {
      const amount = thousands(r(150, 600) * 1000);
      qris += amount;
      out.push({ account: 'qris', at: at(d, h, 55), amount, kind: 'sales', count: r(2, 9) });
    }
    qrisYesterday = qris;
    // The other wallet: a few payments a day, paid into the bank every third morning.
    if (i % 3 === 0 && walletTakings > 0) {
      move('wallet', 'ops', at(d, 7, 0), walletTakings, 'settlement');
      walletTakings = 0;
    }
    for (let k = 0; k < r(1, 3); k++) {
      const amount = thousands(r(40, 160) * 1000);
      walletTakings += amount;
      out.push({ account: 'wallet', at: at(d, 10 + k * 3, 20), amount, kind: 'sales', count: 1 });
    }
    // The safe goes to the bank every three days (11 December: 12.000.000).
    if (i % 3 === 1) move('safe', 'ops', at(d, 17, 40), d.month === 12 && d.day === 11 ? 12000000 : thousands(r(6000, 9000) * 1000));
    // A supplier is paid every day but Sunday.
    if (i % 7 !== 0) {
      const party = suppliers[r(0, suppliers.length - 1)];
      const ref = `PO-${String(d.year).slice(2)}${pad(d.month)}-${String(i + 1).padStart(3, '0')}`;
      out.push({ account: 'ops', at: at(d, 10, 20), amount: -thousands(r(4000, 9000) * 1000), kind: 'purchase', party, ref });
    }
  });
  // Monthly: the payroll account is filled, salaries paid, fees charged.
  move('ops', 'payroll', '2026-11-24T09:00', 30000000);
  out.push({ account: 'payroll', at: '2026-11-25T08:00', amount: -28500000, kind: 'salary', ref: '2026-11' });
  out.push({ account: 'ops', at: '2026-11-30T23:59', amount: -15000, kind: 'bankFee' });
  out.push({ account: 'payroll', at: '2026-11-30T23:59', amount: -10000, kind: 'bankFee' });
  out.push({ account: 'ops', at: '2026-12-05T11:00', amount: -1450000, kind: 'record', category: 'utilities', note: 'PLN November' });

  return out
    .sort((a, b) => a.at.localeCompare(b.at) || a.account.localeCompare(b.account))
    .map((t, i) => ({ ...t, id: `t${String(i + 1).padStart(5, '0')}` }));
}

export const startTxns: readonly Txn[] = makeTxns();

// The opening balance of each account is what makes it end on the balance
// above after all its movements, so the numbers add up.
export const startAccounts: readonly Account[] = seeds.map((s) => ({
  ...s,
  opening: balances[s.id] - startTxns.filter((t) => t.account === s.id).reduce((sum, t) => sum + t.amount, 0),
}));
