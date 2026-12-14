import type { ImportNoun, ImportRow, ImportRowStatus } from './types';

// The plain logic of ImportDialog, kept apart so it is tested without a
// browser: the steps, the counts behind the chips, which rows a chip shows,
// the chips' order on phones and the noun of the main button.

export type ImportStep = 'pick' | 'check' | 'done';
export const importSteps: readonly ImportStep[] = ['pick', 'check', 'done'];

// stepNumber is the step's place, from 1 ("Step 2 of 3").
export function stepNumber(step: ImportStep): number {
  return importSteps.indexOf(step) + 1;
}

// ImportChip is a quick chip of the check step: every row, or one status.
export type ImportChip = 'all' | ImportRowStatus;

export type ImportCounts = Record<ImportChip, number>;

// importCounts counts the rows per status, and all of them.
export function importCounts(rows: readonly ImportRow[]): ImportCounts {
  const counts: ImportCounts = { all: rows.length, new: 0, update: 0, error: 0 };
  for (const r of rows) counts[r.status] += 1;
  return counts;
}

// importable is the number of rows Import saves: the new and changed ones.
export function importable(counts: ImportCounts): number {
  return counts.new + counts.update;
}

// rowsToImport are the rows onImport gets: every row that is not wrong.
export function rowsToImport(rows: readonly ImportRow[]): ImportRow[] {
  return rows.filter((r) => r.status !== 'error');
}

// errorRows are the wrong rows ("Download wrong rows").
export function errorRows(rows: readonly ImportRow[]): ImportRow[] {
  return rows.filter((r) => r.status === 'error');
}

// chipRows are the rows a chip shows, in the file's order.
export function chipRows(rows: readonly ImportRow[], chip: ImportChip): ImportRow[] {
  return chip === 'all' ? [...rows] : rows.filter((r) => r.status === chip);
}

// chipOrder is the order of the chips. On desktop: All, New, Update, Errors.
// On phones the wrong rows come first, so problems are seen without
// scrolling. The Errors chip shows only when there are wrong rows.
export function chipOrder(counts: ImportCounts, phone: boolean): ImportChip[] {
  const base: ImportChip[] = ['all', 'new', 'update'];
  if (counts.error === 0) return base;
  return phone ? ['error', ...base] : [...base, 'error'];
}

// startChip is the chip the check step opens on: Errors on phones when some
// rows are wrong, else All.
export function startChip(counts: ImportCounts, phone: boolean): ImportChip {
  return phone && counts.error > 0 ? 'error' : 'all';
}

// nounText is the noun for n things ("medicine" / "medicines"); null when
// the app gave none (the kit's own "rows" is used then).
export function nounText(noun: ImportNoun | undefined, n: number): string | null {
  if (noun === undefined) return null;
  if (typeof noun === 'function') return noun(n);
  return n === 1 ? noun.one : noun.other;
}

// isEmptyValue: a cell with nothing in it shows a dash.
export function isEmptyValue(value: unknown): boolean {
  return value === undefined || value === null || value === false || (typeof value === 'string' && value.trim() === '');
}

// acceptsFile says whether a file matches an accept list ('.csv,.xlsx',
// 'text/csv', 'image/*'); everything matches without a list. A dropped
// file skips the input's own filter, so the dialog checks it here.
export function acceptsFile(file: { name: string; type: string }, accept: string | undefined): boolean {
  const parts = (accept ?? '')
    .split(',')
    .map((p) => p.trim().toLowerCase())
    .filter(Boolean);
  if (parts.length === 0) return true;
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return parts.some((p) => {
    if (p.startsWith('.')) return name.endsWith(p);
    if (p.endsWith('/*')) return type.startsWith(p.slice(0, -1));
    return type === p;
  });
}

// canClose: the dialog closes from every step (nothing is saved before
// Import), except while the file is being checked or the rows imported.
export function canClose(busy: boolean): boolean {
  return !busy;
}

// errorMessage is what a thrown error says, or null for one without a message.
export function errorMessage(error: unknown): string | null {
  if (error instanceof Error && error.message.trim() !== '') return error.message;
  if (typeof error === 'string' && error.trim() !== '') return error;
  return null;
}
