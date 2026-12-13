// The statement model: the rows of a financial statement (balance sheet,
// profit and loss, cash flow, changes in equity) as plain data, and the sums
// behind its subtotals and totals (guidelines section 5, "Financial
// statements"). Statement.Rows draws a model; statementSheet turns one into
// spreadsheet rows. Amounts are signed: costs, returns and depreciation are
// negative and show in brackets.

// Amounts holds one amount per column (this period, the previous one);
// null is an empty cell.
export type Amounts = readonly (number | null)[];

export interface StatementColumn {
  id: string;
  // label is the column's heading: "2026", "31 Dec 2026".
  label: string;
}

// A section is an uppercase heading that is not folded (ASSETS); a group is
// a foldable heading with its accounts (Current assets); a line is one
// account; a subtotal has a line above its amounts; a total has a double
// underline. `sum` lists the ids whose amounts make a subtotal or total: the
// ids of lines, groups (all their accounts), sections or other subtotals.
export type StatementRow =
  | { kind: 'section'; id: string; label: string; rows: readonly StatementRow[] }
  | { kind: 'group'; id: string; label: string; rows: readonly StatementRow[] }
  | { kind: 'line'; id: string; label: string; values: Amounts; depth?: number }
  | { kind: 'subtotal' | 'total'; id: string; label: string; sum: readonly string[] };

export type StatementRowKind = StatementRow['kind'];

export interface StatementModel {
  columns: readonly StatementColumn[];
  rows: readonly StatementRow[];
  // change adds the change column (the first column against the second),
  // used on the profit and loss.
  change?: boolean;
  // check compares two rows' amounts (the balance sheet's total assets and
  // total liabilities and equity) in the line under the statement.
  check?: { a: string; b: string };
}

// FlatRow is a row in reading order with its indent (0 = flush left).
export interface FlatRow {
  row: StatementRow;
  depth: number;
  // values are the row's amounts: a line's own, the sum of a group's or
  // section's accounts, or the sum behind a subtotal or total.
  values: Amounts;
  // folded is set on a group heading whose accounts are hidden.
  folded?: boolean;
}

// sumAmounts adds amounts column by column; a column where every amount is
// null stays null.
export function sumAmounts(list: readonly Amounts[], columns: number): (number | null)[] {
  const out: (number | null)[] = Array.from({ length: columns }, () => null);
  for (const amounts of list) {
    for (let i = 0; i < columns; i++) {
      const v = amounts[i];
      if (v === null || v === undefined) continue;
      out[i] = (out[i] ?? 0) + v;
    }
  }
  return out;
}

function index(rows: readonly StatementRow[], into = new Map<string, StatementRow>()): Map<string, StatementRow> {
  for (const row of rows) {
    if (into.has(row.id)) throw new Error(`statement: the id "${row.id}" is used twice`);
    into.set(row.id, row);
    if (row.kind === 'group' || row.kind === 'section') index(row.rows, into);
  }
  return into;
}

// statementValues gives the amounts of every row of the model by id. A
// group or section is the sum of its accounts (lines and groups inside it,
// not its own subtotals); a subtotal or total is the sum of its `sum` ids.
export function statementValues(model: StatementModel): Map<string, Amounts> {
  const columns = model.columns.length;
  const byId = index(model.rows);
  const values = new Map<string, Amounts>();
  const busy = new Set<string>();

  const valueOf = (id: string): Amounts => {
    const done = values.get(id);
    if (done) return done;
    const row = byId.get(id);
    if (!row) throw new Error(`statement: no row has the id "${id}"`);
    if (busy.has(id)) throw new Error(`statement: the sum of "${id}" refers back to itself`);
    busy.add(id);
    let v: Amounts;
    if (row.kind === 'line') v = Array.from({ length: columns }, (_, i) => row.values[i] ?? null);
    else if (row.kind === 'group' || row.kind === 'section') {
      const parts = row.rows.filter((r) => r.kind === 'line' || r.kind === 'group' || r.kind === 'section');
      v = sumAmounts(
        parts.map((r) => valueOf(r.id)),
        columns,
      );
    } else v = sumAmounts(row.sum.map(valueOf), columns);
    busy.delete(id);
    values.set(id, v);
    return v;
  };

  for (const id of byId.keys()) valueOf(id);
  return values;
}

// flattenRows lists the rows in reading order with their indent. Inside a
// group its accounts sit one step in and its subtotals at the group's own
// step; top-level accounts sit one step in, like the mockups' cost lines.
// The accounts of a group in `folded` are left out (the heading shows their
// sum instead).
export function flattenRows(model: StatementModel, folded: ReadonlySet<string> = new Set()): FlatRow[] {
  const values = statementValues(model);
  const out: FlatRow[] = [];
  const walk = (rows: readonly StatementRow[], depth: number, top: boolean) => {
    for (const row of rows) {
      const v = values.get(row.id)!;
      if (row.kind === 'section') {
        out.push({ row, depth, values: v });
        walk(row.rows, depth, top);
      } else if (row.kind === 'group') {
        const at = top ? depth : depth + 1;
        const isFolded = folded.has(row.id);
        out.push({ row, depth: at, values: v, folded: isFolded });
        if (!isFolded) walk(row.rows, at, false);
      } else if (row.kind === 'line') out.push({ row, depth: row.depth ?? depth + 1, values: v });
      else out.push({ row, depth, values: v });
    }
  };
  walk(model.rows, 0, true);
  return out;
}

// toggleFold opens a folded group or folds an open one.
export function toggleFold(folded: ReadonlySet<string>, id: string): Set<string> {
  const next = new Set(folded);
  if (next.has(id)) next.delete(id);
  else next.add(id);
  return next;
}

// groupIds lists the ids of every foldable group, to fold them all.
export function groupIds(rows: readonly StatementRow[]): string[] {
  return rows.flatMap((r) =>
    r.kind === 'group' ? [r.id, ...groupIds(r.rows)] : r.kind === 'section' ? groupIds(r.rows) : [],
  );
}
