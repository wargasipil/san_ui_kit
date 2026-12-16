import { addDays, compareYmd, type Ymd } from '@wargasipil/san-ui-kit';
import { catalog, customers, today } from './data';

// The shop's prescriptions: who they are for, the doctor, how long they are
// valid, their lines with the dosage and how much of each line has been
// given. Made up from a fixed seed, as the sales.

export type RxStatus = 'active' | 'done' | 'expired' | 'cancelled';

export interface RxLine {
  sku: string;
  qty: number;
  // use is the dosage as the doctor wrote it ("1 × sehari pagi").
  use: string;
  given: number;
}

export interface Rx {
  no: string;
  patient: string;
  doctor: string;
  age: number | null;
  weight: number | null;
  allergy: string;
  issued: Ymd;
  validUntil: Ymd;
  lines: RxLine[];
  cancelled: boolean;
  // fills are the sales that gave its medicines.
  fills: string[];
}

// A prescription is valid 90 days from the day it was written, unless the
// doctor writes otherwise.
export const VALID_DAYS = 90;
export const validFrom = (issued: Ymd) => addDays(issued, VALID_DAYS);

export function rxStatus(rx: Rx, on: Ymd = today): RxStatus {
  if (rx.cancelled) return 'cancelled';
  if (rx.lines.every((l) => l.given >= l.qty)) return 'done';
  if (compareYmd(rx.validUntil, on) < 0) return 'expired';
  return 'active';
}

// givenOf counts the lines given in full, of all its lines ("2/3 items").
export function givenOf(rx: Rx): { given: number; total: number } {
  return { given: rx.lines.filter((l) => l.given >= l.qty).length, total: rx.lines.length };
}

// remaining are the lines still to give, with what is left of each.
export const remaining = (rx: Rx) =>
  rx.lines.filter((l) => l.qty > l.given).map((l) => ({ sku: l.sku, qty: l.qty - l.given }));

// fill records a sale that gave some of the prescription's medicines.
export function fill(rx: Rx, sale: string, lines: readonly { sku: string; qty: number }[]): Rx {
  return {
    ...rx,
    fills: [...rx.fills, sale],
    lines: rx.lines.map((l) => {
      const sold = lines.find((s) => s.sku === l.sku);
      return sold ? { ...l, given: Math.min(l.qty, l.given + sold.qty) } : l;
    }),
  };
}

export const rxNo = (n: number) => `R-${String(n).padStart(4, '0')}`;

const fixed: Rx[] = [
  {
    no: rxNo(412),
    patient: 'P-001',
    doctor: 'dr. Andi Wijaya',
    age: 54,
    weight: 62,
    allergy: 'Penisilin',
    issued: { year: 2026, month: 12, day: 6 },
    validUntil: { year: 2027, month: 3, day: 6 },
    lines: [
      { sku: 'AML-005', qty: 3, use: '1 × sehari pagi', given: 3 },
      { sku: 'MET-500', qty: 6, use: '2 × sehari sesudah makan', given: 6 },
      { sku: 'AMX-500', qty: 1, use: '3 × sehari, habiskan', given: 0 },
    ],
    cancelled: false,
    fills: ['J-2612-0101'],
  },
  {
    no: rxNo(409),
    patient: 'P-002',
    doctor: 'dr. Rina Kurnia',
    age: 41,
    weight: 70,
    allergy: '',
    issued: { year: 2026, month: 12, day: 1 },
    validUntil: { year: 2027, month: 3, day: 1 },
    lines: [{ sku: 'CFX-500', qty: 1, use: '2 × sehari', given: 1 }],
    cancelled: false,
    fills: ['J-2612-0012'],
  },
  {
    no: rxNo(398),
    patient: 'P-003',
    doctor: 'Klinik Mitra Sehat',
    age: 33,
    weight: 51,
    allergy: 'Sulfa',
    issued: { year: 2026, month: 9, day: 2 },
    validUntil: { year: 2026, month: 12, day: 2 },
    lines: [
      { sku: 'SLB-002', qty: 2, use: '3 × sehari bila sesak', given: 0 },
      { sku: 'LOR-010', qty: 1, use: '1 × sehari malam', given: 0 },
    ],
    cancelled: false,
    fills: [],
  },
];

function seeded(seed: number) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const doctors = ['dr. Andi Wijaya', 'dr. Rina Kurnia', 'dr. Hendra Gunawan', 'dr. Sari Puspita', 'Klinik Mitra Sehat'];
const uses = ['1 × sehari pagi', '2 × sehari sesudah makan', '3 × sehari', '1 × sehari malam'];
const rxMeds = catalog.filter((m) => m.rx && !m.allergen);

// The kind each made-up prescription gets, so the list has the mockup's
// counts with the three above: 12 active, 140 done, 9 expired, 2
// cancelled. The newest are active, the oldest expired.
function kindAt(i: number): RxStatus {
  if (i < 11) return 'active';
  if (i === 40 || i === 95) return 'cancelled';
  if (i >= 152) return 'expired';
  return 'done';
}

// startPrescriptions: R-0250 to R-0412, newest first.
export function startPrescriptions(): Rx[] {
  const rand = seeded(412);
  const out: Rx[] = [...fixed];
  const taken = new Set(fixed.map((r) => r.no));
  let k = 0;
  for (let n = 411; n >= 250; n--) {
    if (taken.has(rxNo(n))) continue;
    const kind = kindAt(k++);
    const back = kind === 'expired' ? 95 + k : kind === 'active' ? Math.floor(k * 3) : 10 + Math.floor(k * 0.9);
    const issued = addDays(today, -back);
    const p = customers[Math.floor(rand() * customers.length)];
    const count = 1 + Math.floor(rand() * 2);
    const lines: RxLine[] = [];
    for (let i = 0; i < count; i++) {
      const m = rxMeds[Math.floor(rand() * rxMeds.length)];
      if (lines.some((l) => l.sku === m.sku)) continue;
      const qty = 1 + Math.floor(rand() * 3);
      const given = kind === 'done' ? qty : kind === 'active' && i === 0 && rand() > 0.5 ? qty : 0;
      lines.push({ sku: m.sku, qty, use: uses[Math.floor(rand() * uses.length)], given });
    }
    if (kind === 'active' && lines.every((l) => l.given >= l.qty)) lines[0].given = 0;
    out.push({
      no: rxNo(n),
      patient: p.id,
      doctor: doctors[Math.floor(rand() * doctors.length)],
      age: p.age,
      weight: p.weight,
      allergy: '',
      issued,
      validUntil: validFrom(issued),
      lines,
      cancelled: kind === 'cancelled',
      fills: kind === 'done' ? [`J-2611-${String(n).padStart(4, '0')}`] : [],
    });
  }
  return out.sort((a, b) => b.no.localeCompare(a.no));
}
