import { compareYmd, type Ymd } from '@wargasipil/san-ui-kit';
import { medicineOf, type Rx, rxNo, today, validFrom } from './selling';

// The new prescription form: its fields, its checks and the prescription
// it makes.

export interface FormLine {
  key: number;
  sku: string;
  qty: string;
  use: string;
}

export interface RxForm {
  patient: string;
  doctor: string;
  age: string;
  weight: string;
  allergy: string;
  issued: Ymd;
  until: Ymd;
  // untilSet: the valid-until date was picked, so it no longer follows the issue date.
  untilSet: boolean;
  lines: FormLine[];
}

export const emptyLine = (key: number): FormLine => ({ key, sku: '', qty: '', use: '' });

export const newForm = (): RxForm => ({
  patient: '',
  doctor: '',
  age: '',
  weight: '',
  allergy: '',
  issued: today,
  until: validFrom(today),
  untilSet: false,
  lines: [emptyLine(1)],
});

export interface RxErrors {
  patient?: boolean;
  doctor?: boolean;
  until?: boolean;
  noLines?: boolean;
  lines: Record<number, { sku?: boolean; qty?: boolean }>;
}

const wholeFromOne = (v: string) => /^\d+$/.test(v.trim()) && Number(v) >= 1;

// checkRx answers the form: patient and doctor required, valid until after
// the issue date, at least one medicine, each with a whole quantity from 1.
// Empty lines are left out, not errors.
export function checkRx(f: RxForm): RxErrors {
  const e: RxErrors = { lines: {} };
  if (!f.patient) e.patient = true;
  if (!f.doctor.trim()) e.doctor = true;
  if (compareYmd(f.until, f.issued) <= 0) e.until = true;
  const filled = f.lines.filter((l) => l.sku || l.qty.trim() || l.use.trim());
  if (filled.length === 0) e.noLines = true;
  for (const l of filled) {
    const le: { sku?: boolean; qty?: boolean } = {};
    if (!l.sku) le.sku = true;
    if (!wholeFromOne(l.qty)) le.qty = true;
    if (le.sku || le.qty) e.lines[l.key] = le;
  }
  return e;
}

export const patientErrors = (e: RxErrors) => [e.patient, e.doctor, e.until].filter(Boolean).length;
export const lineErrors = (e: RxErrors) =>
  (e.noLines ? 1 : 0) + Object.values(e.lines).reduce((n, l) => n + (l.sku ? 1 : 0) + (l.qty ? 1 : 0), 0);

// makeRx turns a checked form into a prescription with the next number.
export function makeRx(f: RxForm, n: number): Rx {
  return {
    no: rxNo(n),
    patient: f.patient,
    doctor: f.doctor.trim(),
    age: f.age.trim() ? Number(f.age) : null,
    weight: f.weight.trim() ? Number(f.weight) : null,
    allergy: f.allergy.trim(),
    issued: f.issued,
    validUntil: f.until,
    lines: f.lines
      .filter((l) => l.sku)
      .map((l) => ({ sku: l.sku, qty: Number(l.qty), use: l.use.trim(), given: 0 })),
    cancelled: false,
    fills: [],
  };
}

// withIssued moves the issue date; valid until follows it (90 days later)
// until it was picked.
export const withIssued = (f: RxForm, issued: Ymd): RxForm => ({
  ...f,
  issued,
  until: f.untilSet ? f.until : validFrom(issued),
});

export const unitOfSku = (sku: string) => (sku ? medicineOf(sku).unit : null);
