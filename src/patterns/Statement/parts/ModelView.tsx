import { Fragment, useMemo } from 'react';
import type { StatementOpenDetails } from '../context';
import { type Amounts, type StatementModel, type StatementRow, statementValues } from '../model';
import { StatementCheckLine } from './CheckLine';
import { StatementColumns } from './Columns';
import { StatementGroup } from './Group';
import { StatementLine } from './Line';
import { StatementSection } from './Section';
import { StatementSubtotal } from './Subtotal';
import { StatementTotal } from './Total';

// StatementModelOpenDetails is StatementOpenDetails plus the line's id.
export interface StatementModelOpenDetails extends StatementOpenDetails {
  id: string;
}

export interface StatementModelProps {
  // model is the statement as data (see model.ts): its rows, with the sums
  // of the subtotals and totals worked out from the lines.
  model: StatementModel;
  // onOpen makes every account's amounts open the transactions behind them.
  onOpen?(details: StatementModelOpenDetails): void;
}

// Model draws a statement model: the table (Columns) with every row as its
// part, then the balance check when the model has one. Root's columns and
// change should be the model's.
export function StatementModelView({ model, onOpen }: StatementModelProps) {
  const values = useMemo(() => statementValues(model), [model]);
  const of = (id: string): Amounts => values.get(id) ?? [];

  const draw = (rows: readonly StatementRow[]) =>
    rows.map((row) => {
      switch (row.kind) {
        case 'section':
          return (
            <StatementSection key={row.id} label={row.label}>
              {draw(row.rows)}
            </StatementSection>
          );
        case 'group':
          return (
            <StatementGroup key={row.id} id={row.id} label={row.label} values={of(row.id)}>
              {draw(row.rows)}
            </StatementGroup>
          );
        case 'line':
          return (
            <StatementLine
              key={row.id}
              label={row.label}
              values={of(row.id)}
              indent={row.depth}
              onOpen={onOpen ? (d) => onOpen({ ...d, id: row.id }) : undefined}
            />
          );
        case 'subtotal':
          return <StatementSubtotal key={row.id} label={row.label} values={of(row.id)} />;
        case 'total':
          return <StatementTotal key={row.id} label={row.label} values={of(row.id)} />;
        default:
          return <Fragment />;
      }
    });

  return (
    <>
      <StatementColumns>{draw(model.rows)}</StatementColumns>
      {model.check && <StatementCheckLine a={of(model.check.a)} b={of(model.check.b)} />}
    </>
  );
}
