import type { I18n, ImportColumn, ImportRow } from '@wargasipil/san-ui-kit';
import { type Aliases, type CheckedRow, numberOf } from './check';
import { toCsv } from './csv';
import { codeFields, type FieldId, type ImportKind, kindSpecs, numberFields } from './kinds';
import { type ImpKey, messages } from './messages';

// How the page talks about an import: the file's column names, the check
// table's columns, the rows ImportDialog shows and the downloaded files.

type T = I18n<ImpKey>['t'];

const fieldIds = (): FieldId[] => [...new Set(Object.values(kindSpecs).flatMap((s) => s.fields.map((f) => f.id)))];

// aliases are the header names a column may have: English or Indonesian.
export function aliases(): Aliases {
  const out = {} as Record<FieldId, string[]>;
  for (const id of fieldIds()) out[id] = [messages.en[`imp.h.${id}`], messages.id[`imp.h.${id}`]];
  return out;
}

// headerNames are the column names in the page's language ("harga").
export function headerNames(t: T): Record<FieldId, string> {
  const out = {} as Record<FieldId, string>;
  for (const id of fieldIds()) out[id] = t(`imp.h.${id}` as ImpKey);
  return out;
}

// money writes a price the way the shop shows it: "Rp 7.000".
export const money = (n: number, lang: string) => `Rp ${n.toLocaleString(lang === 'id' ? 'id-ID' : 'en-US')}`;

// cellText shows a value: prices as money when they are numbers, the rest as typed.
export function cellText(id: FieldId, value: string | undefined, lang: string): string {
  const v = value ?? '';
  if (id === 'price' && /^[\d.,]+$/.test(v) && v !== '') return money(numberOf(v), lang);
  // A wrong price keeps what the file says, after the currency, as the shop shows prices.
  if (id === 'price' && v !== '') return `Rp ${v}`;
  return v;
}

// columnsOf are the check table's columns of a kind.
export function columnsOf(kind: ImportKind, t: T): ImportColumn[] {
  return kindSpecs[kind].shown.map((id) => ({
    key: id,
    label: t(`imp.col.${id}` as ImpKey),
    numeric: numberFields.includes(id),
    mono: codeFields.includes(id),
    card: id === 'name' ? 'title' : id === 'unit' ? 'hidden' : 'meta',
  }));
}

// dialogRows turns checked rows into ImportDialog's rows.
export function dialogRows(kind: ImportKind, rows: readonly CheckedRow[], t: T, lang: string): ImportRow[] {
  return rows.map((r) => ({
    line: r.line,
    status: r.status,
    reason: r.problem ? t(r.problem.key, r.problem.vars) : undefined,
    badge: r.status === 'update' && r.changed?.includes('price') ? t('imp.badge.price') : undefined,
    values: Object.fromEntries(kindSpecs[kind].shown.map((id) => [id, cellText(id, r.values[id], lang)])),
  }));
}

// rowsCsv is a file of rows (the wrong ones, or all of them for the report):
// the row number, the status, the reason and the row's cells.
export function rowsCsv(kind: ImportKind, rows: readonly CheckedRow[], t: T): string {
  const names = headerNames(t);
  const fields = kindSpecs[kind].fields.map((f) => f.id);
  return toCsv(
    [t('imp.report.line'), t('imp.report.status'), t('imp.report.reason'), ...fields.map((f) => names[f])],
    rows.map((r) => [
      r.line,
      t(`imp.st.${r.status}` as ImpKey),
      r.problem ? t(r.problem.key, r.problem.vars) : '',
      ...fields.map((f) => r.values[f] ?? ''),
    ]),
  );
}

// downloadText saves a text as a file (the browser's download).
export function downloadText(name: string, text: string) {
  const url = URL.createObjectURL(new Blob(['\uFEFF', text], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
