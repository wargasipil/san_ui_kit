import type { ReactNode } from 'react';
import { type StatementOpenDetails, useLevel } from '../context';
import type { Amounts } from '../model';
import { AmountRow } from './AmountRow';

export interface StatementLineProps {
  // label is the account's name ("Penjualan").
  label: ReactNode;
  // values are its amounts per column (negative for costs); null is empty.
  values: Amounts;
  // indent sets the indent in steps; default one step in from its group.
  indent?: number;
  // onOpen makes each amount open the transactions behind it (rule 2).
  onOpen?(details: StatementOpenDetails): void;
  'data-testid'?: string;
}

// Line is one account of the statement.
export function StatementLine({ label, values, indent, onOpen, 'data-testid': testId }: StatementLineProps) {
  const { level } = useLevel();
  return (
    <AmountRow
      kind="line"
      label={label}
      values={values}
      depth={indent ?? level + 1}
      onOpen={onOpen}
      testId={testId ?? 'statement-line'}
    />
  );
}
