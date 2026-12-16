import type { CheckedRow } from './check';
import { keyOf } from './check';
import type { Records, Rec } from './data';
import type { KindSpec } from './kinds';

// Saving an import in memory (an app sends the rows to its server): new rows
// are added at the top, updates change the record with the same key (only
// the cells the file fills in), wrong rows are skipped. The records the
// import touched carry a mark until the next import of that kind.

export interface ApplyResult {
  records: Records;
  created: number;
  updated: number;
}

export function applyImport(records: Records, spec: KindSpec, rows: readonly CheckedRow[]): ApplyResult {
  const list: Rec[] = records[spec.kind].map((r) => ({ values: r.values }));
  const added: Rec[] = [];
  let updated = 0;
  for (const row of rows) {
    if (row.status === 'error') continue;
    const key = keyOf(spec, row.values);
    const filled = Object.fromEntries(Object.entries(row.values).filter(([, v]) => v !== undefined && v !== ''));
    const at = list.findIndex((r) => keyOf(spec, r.values) === key);
    if (row.status === 'update' && at >= 0) {
      list[at] = { values: { ...list[at].values, ...filled }, mark: 'update' };
      updated += 1;
    } else if (at < 0 && !added.some((r) => keyOf(spec, r.values) === key)) {
      added.push({ values: filled, mark: 'new' });
    }
  }
  return { records: { ...records, [spec.kind]: [...added, ...list] }, created: added.length, updated };
}
