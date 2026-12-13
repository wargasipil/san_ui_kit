import { changeOf } from './format';
import { type Amounts, flattenRows, type StatementModel, type StatementRow, type StatementRowKind } from './model';

// statementSheet turns a statement model into spreadsheet rows for the
// app's own Excel writer (guidelines section 5, "Financial statements", rule
// 6: the same statement as real numbers and formulas). The kit writes no
// file and needs no spreadsheet library: each cell carries its value, and
// subtotals, totals, the change and the balance check also carry a formula
// (A1 style, without the leading "="), so the file recalculates when a
// number is corrected. Column A holds the labels, then one column per
// period, then the change column when the model has one.
//
//   const sheet = statementSheet(model, { company: 'Example Pharmacy', title: 'Profit and loss', period: '…' });
//   // SheetJS:  ws[ref] = cell.formula ? { f: cell.formula, v: cell.value } : { v: cell.value }
//   // ExcelJS:  row.getCell(i).value = cell.formula ? { formula: cell.formula, result: cell.value } : cell.value

export interface SheetCell {
  value: string | number | null;
  // formula is an A1 formula without "=": "B7+B8", "IF(C9=0,\"\",(B9-C9)/ABS(C9))".
  formula?: string;
  // format: 'amount' (#,##0;(#,##0) for brackets) or 'percent' (0%).
  format?: 'amount' | 'percent';
}

export type SheetRowKind = StatementRowKind | 'heading' | 'columns' | 'blank' | 'check';

export interface SheetRow {
  kind: SheetRowKind;
  // depth is the label's indent (an Excel writer sets the cell's indent).
  depth: number;
  cells: SheetCell[];
}

export interface StatementSheet {
  rows: SheetRow[];
  // columns is the number of columns (labels, periods, change).
  columns: number;
  // amountFormat and percentFormat are Excel number formats for the cells
  // marked 'amount' and 'percent'.
  amountFormat: string;
  percentFormat: string;
}

export interface StatementSheetOptions {
  company?: string;
  title?: string;
  // period is the period line: "For the year ended 31 December 2026 · in Rupiah".
  period?: string;
  // labelHeading heads column A (empty by default).
  labelHeading?: string;
  // changeHeading heads the change column ("Change").
  changeHeading?: string;
  // checkLabel names the balance check row ("Assets − (liabilities + equity)").
  checkLabel?: string;
}

// columnName: 0 -> "A", 25 -> "Z", 26 -> "AA".
export function columnName(i: number): string {
  let n = i + 1;
  let s = '';
  while (n > 0) {
    const r = (n - 1) % 26;
    s = String.fromCharCode(65 + r) + s;
    n = Math.floor((n - 1) / 26);
  }
  return s;
}

const cell = (value: SheetCell['value'], more: Omit<SheetCell, 'value'> = {}): SheetCell => ({ value, ...more });

export function statementSheet(model: StatementModel, options: StatementSheetOptions = {}): StatementSheet {
  const n = model.columns.length;
  const width = 1 + n + (model.change ? 1 : 0);
  const rows: SheetRow[] = [];
  const blankRow = (): SheetRow => ({ kind: 'blank', depth: 0, cells: [] });

  for (const text of [options.company, options.title, options.period]) {
    if (text) rows.push({ kind: 'heading', depth: 0, cells: [cell(text)] });
  }
  if (rows.length > 0) rows.push(blankRow());
  rows.push({
    kind: 'columns',
    depth: 0,
    cells: [
      cell(options.labelHeading ?? ''),
      ...model.columns.map((c) => cell(c.label)),
      ...(model.change ? [cell(options.changeHeading ?? '')] : []),
    ],
  });

  // The sheet row (1-based) of every statement row, then the cells it sums.
  const flat = flattenRows(model);
  const first = rows.length + 1;
  const rowOf = new Map(flat.map((f, i) => [f.row.id, first + i]));
  const byId = new Map(flat.map((f) => [f.row.id, f.row]));

  // refsOf gives the sheet rows a sum refers to: a line or subtotal is its
  // own row; a group or section stands for the accounts inside it.
  const refsOf = (id: string): number[] => {
    const row = byId.get(id) as StatementRow;
    if (row.kind === 'group' || row.kind === 'section') {
      return row.rows.filter((r) => r.kind === 'line' || r.kind === 'group' || r.kind === 'section').flatMap((r) => refsOf(r.id));
    }
    return [rowOf.get(id)!];
  };

  const amountCells = (values: Amounts, row: StatementRow): SheetCell[] =>
    model.columns.map((_, i) => {
      const value = values[i] ?? null;
      if (row.kind === 'line') return cell(value, { format: 'amount' });
      if (row.kind === 'subtotal' || row.kind === 'total') {
        const col = columnName(i + 1);
        const refs = row.sum.flatMap(refsOf);
        return cell(value, { format: 'amount', formula: refs.length ? refs.map((x) => `${col}${x}`).join('+') : '0' });
      }
      return cell(null);
    });

  flat.forEach((f, i) => {
    const r = first + i;
    const cells = [cell(f.row.label), ...amountCells(f.values, f.row)];
    if (model.change) {
      const amounts = f.row.kind !== 'group' && f.row.kind !== 'section' && n >= 2;
      const change = amounts ? changeOf(f.values[0], f.values[1]) : null;
      const [cur, prev] = [`${columnName(1)}${r}`, `${columnName(2)}${r}`];
      cells.push(
        amounts
          ? cell(change ? change.ratio : null, {
              format: 'percent',
              formula: `IF(OR(${prev}="",${prev}=0),"",(${cur}-${prev})/ABS(${prev}))`,
            })
          : cell(null),
      );
    }
    rows.push({ kind: f.row.kind, depth: f.depth, cells });
  });

  if (model.check) {
    const [a, b] = [rowOf.get(model.check.a), rowOf.get(model.check.b)];
    if (a === undefined || b === undefined) throw new Error('statement: the check names a row that is not there');
    const va = flat[a - first].values;
    const vb = flat[b - first].values;
    rows.push(blankRow());
    rows.push({
      kind: 'check',
      depth: 0,
      cells: [
        cell(options.checkLabel ?? ''),
        ...model.columns.map((_, i) => {
          const col = columnName(i + 1);
          const value = va[i] === null && vb[i] === null ? null : (va[i] ?? 0) - (vb[i] ?? 0);
          return cell(value, { format: 'amount', formula: `${col}${a}-${col}${b}` });
        }),
      ],
    });
  }

  return { rows, columns: width, amountFormat: '#,##0;(#,##0);0', percentFormat: '0%' };
}
