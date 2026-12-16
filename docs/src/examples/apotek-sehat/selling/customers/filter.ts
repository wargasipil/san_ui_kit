import { type CustomerRow, needsAttention } from './ledger';

// The list's filter (guidelines section 6, rule 1): customers with a BPJS
// number, with an NPWP, or that need attention (money owed, an active
// prescription). Several filters on show the customers that match all.

export const filterNames = ['bpjs', 'npwp', 'attention'] as const;
export type FilterName = (typeof filterNames)[number];

const tests: Record<FilterName, (r: CustomerRow) => boolean> = {
  bpjs: (r) => r.c.bpjs !== '',
  npwp: (r) => r.c.npwp !== '',
  attention: needsAttention,
};

export const applyFilter = (rows: readonly CustomerRow[], on: readonly FilterName[]) =>
  rows.filter((r) => on.every((f) => tests[f](r)));
