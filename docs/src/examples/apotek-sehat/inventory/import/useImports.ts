import type { I18n, ImportResult } from '@wargasipil/san-ui-kit';
import { useRef, useState } from 'react';
import { type CheckedRow, checkRows, readRows } from './check';
import { parseCsv } from './csv';
import { type Records, startRecords } from './data';
import { type ImportKind, kindSpecs } from './kinds';
import type { ImpKey } from './messages';
import { applyImport } from './store';
import { aliases, headerNames } from './texts';

type T = I18n<ImpKey>['t'];

// wait stands for the server's time to answer.
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

// useImports keeps the shop's records in memory and runs an import's two
// calls: check reads and checks a file (nothing is saved), save saves the
// checked rows that are not wrong. An app reads the file with a real CSV or
// Excel reader and sends the rows to its server.
export function useImports(t: T) {
  const [records, setRecords] = useState<Records>(startRecords);
  const [last, setLast] = useState<Partial<Record<ImportKind, ImportResult>>>({});
  const checked = useRef<CheckedRow[]>([]);

  const check = async (kind: ImportKind, file: File): Promise<CheckedRow[]> => {
    await wait(400);
    if (/\.xlsx$/i.test(file.name)) throw new Error(t('imp.file.xlsx'));
    const names = headerNames(t);
    const read = readRows(kindSpecs[kind], parseCsv(await file.text()), aliases());
    if (read.missing.length > 0) {
      throw new Error(t('imp.file.columns', { cols: read.missing.map((m) => names[m]).join(', ') }));
    }
    checked.current = checkRows(kindSpecs[kind], read.rows, records, names);
    return checked.current;
  };

  const save = async (kind: ImportKind): Promise<ImportResult> => {
    await wait(700);
    const rows = checked.current;
    const done = applyImport(records, kindSpecs[kind], rows);
    const result = {
      created: done.created,
      updated: done.updated,
      skipped: rows.filter((r) => r.status === 'error').length,
    };
    setRecords(done.records);
    setLast((l) => ({ ...l, [kind]: result }));
    return result;
  };

  return { records, last, checked, check, save };
}
