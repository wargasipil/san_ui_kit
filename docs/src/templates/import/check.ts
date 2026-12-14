import type { CsvTable } from './csv';
import { type Records, type Values, warehouseIds } from './data';
import { type Field, type FieldId, type KindSpec, units } from './kinds';
import type { ImpKey } from './messages';

// Checking a file before anything is saved: each row becomes new (its key is
// not in the shop yet), update (it is: a re-import changes the record instead
// of adding it twice) or error, with the first problem found. Pure logic,
// tested in docs/src/import.test.ts; the page turns it into ImportDialog rows.

// Aliases are the names a column may have in the file, per field (the
// English and the Indonesian header both work), in lower case.
export type Aliases = Record<FieldId, readonly string[]>;

export interface Problem {
  key: ImpKey;
  vars?: Record<string, string | number>;
}

export interface CheckedRow {
  line: number;
  status: 'new' | 'update' | 'error';
  problem?: Problem;
  // changed are the fields an update changes.
  changed?: FieldId[];
  values: Values;
}

export interface ReadFile {
  // missing are the required fields the header lacks.
  missing: FieldId[];
  rows: { line: number; values: Values }[];
}

// readRows maps the file's columns to the kind's fields by their header.
export function readRows(spec: KindSpec, table: CsvTable, aliases: Aliases): ReadFile {
  const at = new Map<FieldId, number>();
  for (const field of spec.fields) {
    const i = table.header.findIndex((h) => aliases[field.id].includes(h));
    if (i >= 0) at.set(field.id, i);
  }
  const missing = spec.fields.filter((fl) => fl.required && !at.has(fl.id)).map((fl) => fl.id);
  const rows = table.rows.map((r) => {
    const values: Values = {};
    for (const [id, i] of at) values[id] = r.cells[i] ?? '';
    return { line: r.line, values };
  });
  return { missing, rows };
}

const wholeNumber = /^(\d+|\d{1,3}([.,]\d{3})+)$/;
const phonePattern = /^\+?\d[\d\s-]{7,15}$/;
const datePattern = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;

// numberOf reads a whole number written "7000", "7.000" or "7,000".
export const numberOf = (s: string) => Number(s.replace(/[.,]/g, ''));

// keyOf is a record's match key: its key fields, upper case, joined.
export const keyOf = (spec: KindSpec, values: Values) =>
  spec.key.map((k) => (values[k] ?? '').trim().toUpperCase()).join('|');

// problemOf is the first thing wrong with one value, or null.
function problemOf(field: Field, value: string, records: Records, col: string): Problem | null {
  if (value === '') return field.required ? { key: 'imp.err.empty', vars: { col } } : null;
  switch (field.type) {
    case 'number':
      return wholeNumber.test(value) ? null : { key: 'imp.err.number', vars: { col } };
    case 'unit':
      return (units as readonly string[]).includes(value.toLowerCase()) ? null : { key: 'imp.err.unit', vars: { value } };
    case 'sku':
      return records.products.some((p) => p.values.sku?.toUpperCase() === value.toUpperCase())
        ? null
        : { key: 'imp.err.sku', vars: { value } };
    case 'warehouse':
      return warehouseIds.includes(value.toLowerCase()) ? null : { key: 'imp.err.warehouse', vars: { value } };
    case 'phone':
      return phonePattern.test(value) ? null : { key: 'imp.err.phone', vars: { col } };
    case 'date':
      return datePattern.test(value) ? null : { key: 'imp.err.date', vars: { col } };
    default:
      return null;
  }
}

// sameValue compares a file's cell with a record's (numbers by value).
function sameValue(field: Field, a: string, b: string): boolean {
  if (field.type === 'number') return numberOf(a) === numberOf(b);
  return a.trim().toLowerCase() === b.trim().toLowerCase();
}

// checkRows checks every row against the kind's fields, the other rows of
// the file (a key twice is an error on the second) and the shop's records.
// names gives the column name the reason quotes ("harga").
export function checkRows(
  spec: KindSpec,
  rows: ReadFile['rows'],
  records: Records,
  names: Record<FieldId, string>,
): CheckedRow[] {
  const seen = new Map<string, number>();
  const have = new Map(records[spec.kind].map((r) => [keyOf(spec, r.values), r]));
  return rows.map(({ line, values }) => {
    for (const field of spec.fields) {
      const problem = problemOf(field, values[field.id] ?? '', records, names[field.id]);
      if (problem) return { line, status: 'error', problem, values };
    }
    const key = keyOf(spec, values);
    const first = seen.get(key);
    if (first !== undefined) {
      return { line, status: 'error', problem: { key: 'imp.err.twice', vars: { line: first } }, values };
    }
    seen.set(key, line);
    const old = have.get(key);
    if (!old) return { line, status: 'new', values };
    const changed = spec.fields
      .filter((fl) => (values[fl.id] ?? '') !== '' && !sameValue(fl, values[fl.id] ?? '', old.values[fl.id] ?? ''))
      .map((fl) => fl.id);
    return { line, status: 'update', changed, values };
  });
}
