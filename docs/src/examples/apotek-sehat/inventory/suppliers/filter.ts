import type { Supplier, SupStatus } from './data';
import type { Debt } from './ledger';

// The list's rows and its filter (guidelines section 6, rule 1): status
// (Active at first) and debt (all, owing, past due). Pure functions,
// unit-tested in the docs tests.

// SupplierRow is a supplier with what the list shows of it, worked out once.
export interface SupplierRow {
  s: Supplier;
  debt: Debt;
  // open is how many of its POs are not received yet.
  open: number;
}

export type DebtFilter = 'all' | 'owing' | 'late';
export const debtFilters: readonly DebtFilter[] = ['all', 'owing', 'late'];

export interface SupFilter {
  // statuses shown; empty shows every supplier.
  statuses: SupStatus[];
  debt: DebtFilter;
}

export const startFilter: SupFilter = { statuses: ['active'], debt: 'all' };
export const noFilter: SupFilter = { statuses: [], debt: 'all' };

export function applyFilter(rows: readonly SupplierRow[], f: SupFilter): SupplierRow[] {
  return rows.filter(
    (r) =>
      (f.statuses.length === 0 || f.statuses.includes(r.s.status)) &&
      (f.debt === 'all' || (f.debt === 'owing' ? r.debt.amount > 0 : r.debt.state === 'late')),
  );
}

// filterCount is how many filters are on (the Filter button shows it).
export const filterCount = (f: SupFilter) => (f.statuses.length > 0 ? 1 : 0) + (f.debt !== 'all' ? 1 : 0);
