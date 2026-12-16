import { addDays, addMonths, compareYmd, type Ymd } from '@wargasipil/san-ui-kit';
import { type Agreement, buyMedicineOf, type BuyUnit, today } from '../../shared/buying/data';

// The agreement form (New agreement, Edit, Renew): its fields, the lines a
// search or a scan adds, its checks (no medicine and unit twice, in the form
// or against an agreement of the same supplier whose dates overlap) and the
// agreements it saves.

export interface AgrLine {
  key: number;
  // id is the agreement the line edits; none on a new line.
  id?: string;
  sku: string;
  unit: BuyUnit;
  price: number | null;
}

export interface AgrForm {
  supplier: string;
  from: Ymd | null;
  to: Ymd | null;
  lines: AgrLine[];
}

export const newForm = (supplier = ''): AgrForm => ({ supplier, from: today, to: null, lines: [] });

// editForm fills the form with one agreement.
export const editForm = (a: Agreement): AgrForm => ({
  supplier: a.supplier,
  from: a.from,
  to: a.to,
  lines: [{ key: 1, id: a.id, sku: a.sku, unit: a.unit, price: a.price }],
});

// renewForm copies an agreement as a new one for the next year: from the day
// after it ends (today when that has passed) for twelve months.
export function renewForm(a: Agreement): AgrForm {
  const next = a.to ? addDays(a.to, 1) : today;
  const from = compareYmd(next, today) < 0 ? today : next;
  return {
    supplier: a.supplier,
    from,
    to: addDays(addMonths(from, 12), -1),
    lines: [{ key: 1, sku: a.sku, unit: a.unit, price: a.price }],
  };
}

const nextKey = (f: AgrForm) => Math.max(0, ...f.lines.map((l) => l.key)) + 1;

// addLine adds a medicine in the first of its units the form does not have
// yet (its usual unit when it has them all: the check then shows the double).
export function addLine(f: AgrForm, sku: string): AgrForm {
  const units = buyMedicineOf(sku).units;
  const taken = f.lines.filter((l) => l.sku === sku).map((l) => l.unit);
  const unit = units.find((u) => !taken.includes(u)) ?? units[0];
  return { ...f, lines: [...f.lines, { key: nextKey(f), sku, unit, price: null }] };
}

export const setLine = (f: AgrForm, key: number, change: Partial<AgrLine>): AgrForm => ({
  ...f,
  lines: f.lines.map((l) => (l.key === key ? { ...l, ...change } : l)),
});

export const removeLine = (f: AgrForm, key: number): AgrForm => ({ ...f, lines: f.lines.filter((l) => l.key !== key) });

// A line's conflict: the same medicine and unit on an earlier line (its
// number), or an agreement of the supplier whose dates overlap.
export type Conflict = { kind: 'line'; n: number } | { kind: 'agreement'; agreement: Agreement };

export interface LineErrors {
  price?: boolean;
  conflict?: Conflict;
}

export interface AgrErrors {
  supplier?: boolean;
  from?: boolean;
  to?: boolean;
  noLines?: boolean;
  lines: Record<number, LineErrors>;
}

// overlaps is true when two periods share a day (null: no end).
export function overlaps(aFrom: Ymd, aTo: Ymd | null, bFrom: Ymd, bTo: Ymd | null): boolean {
  return (!bTo || compareYmd(aFrom, bTo) <= 0) && (!aTo || compareYmd(bFrom, aTo) <= 0);
}

// conflictOf answers one line against the lines before it and the saved agreements.
export function conflictOf(f: AgrForm, index: number, list: readonly Agreement[]): Conflict | undefined {
  const l = f.lines[index];
  const twin = f.lines.findIndex((o, i) => index > i && o.sku === l.sku && o.unit === l.unit);
  if (twin >= 0) return { kind: 'line', n: twin + 1 };
  if (!f.supplier || !f.from) return undefined;
  const from = f.from;
  const editing = new Set(f.lines.map((x) => x.id).filter(Boolean));
  const hit = list.find(
    (a) =>
      !editing.has(a.id) &&
      a.supplier === f.supplier &&
      a.sku === l.sku &&
      a.unit === l.unit &&
      overlaps(from, f.to, a.from, a.to),
  );
  return hit ? { kind: 'agreement', agreement: hit } : undefined;
}

// checkForm: a supplier, the first day, an end (when given) after it, at
// least one line, each with a price above zero and no conflict.
export function checkForm(f: AgrForm, list: readonly Agreement[]): AgrErrors {
  const e: AgrErrors = { lines: {} };
  if (!f.supplier) e.supplier = true;
  if (!f.from) e.from = true;
  if (f.from && f.to && compareYmd(f.to, f.from) <= 0) e.to = true;
  if (f.lines.length === 0) e.noLines = true;
  f.lines.forEach((l, i) => {
    const le: LineErrors = {};
    if (l.price === null || 0 >= l.price) le.price = true;
    const c = conflictOf(f, i, list);
    if (c) le.conflict = c;
    if (le.price || le.conflict) e.lines[l.key] = le;
  });
  return e;
}

export const headErrors = (e: AgrErrors) => [e.supplier, e.from, e.to].filter(Boolean).length;
export const lineErrors = (e: AgrErrors) =>
  (e.noLines ? 1 : 0) + Object.values(e.lines).reduce((n, l) => n + (l.price ? 1 : 0) + (l.conflict ? 1 : 0), 0);

// idOf is the number of the n-th agreement: K-061.
export const idOf = (n: number) => `K-${String(n).padStart(3, '0')}`;

// applyForm saves a checked form into the list: lines with an id change
// their agreement (keeping its last purchase), new lines get the next numbers
// from `next`. It returns the new list and the ids it saved.
export function applyForm(list: readonly Agreement[], f: AgrForm, next: number): { list: Agreement[]; ids: string[] } {
  const out = [...list];
  const ids: string[] = [];
  let n = next;
  for (const l of f.lines) {
    const base = { supplier: f.supplier, sku: l.sku, unit: l.unit, price: l.price ?? 0, from: f.from ?? today, to: f.to };
    const at = l.id ? out.findIndex((a) => a.id === l.id) : -1;
    if (at >= 0) out[at] = { ...out[at], ...base };
    else out.push({ id: idOf(n++), ...base });
    ids.push(at >= 0 ? out[at].id : out[out.length - 1].id);
  }
  return { list: out, ids };
}

// lastPrice is the hint under a line: what the shop last paid this supplier
// for the medicine in that unit, else the last buy price of its usual unit.
export function lastPrice(list: readonly Agreement[], supplier: string, sku: string, unit: BuyUnit): number | null {
  const bought = list.filter((a) => a.supplier === supplier && a.sku === sku && a.unit === unit && a.lastBought);
  const latest = bought.sort((a, b) => compareYmd(b.from, a.from))[0];
  if (latest?.lastBought) return latest.lastBought;
  const m = buyMedicineOf(sku);
  return m.units[0] === unit ? m.price : null;
}
