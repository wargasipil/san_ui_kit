import type { ReactNode } from 'react';
import { useLevel } from '../context';
import type { Amounts } from '../model';
import { AmountRow } from './AmountRow';

export interface StatementSubtotalProps {
  // label names the sum ("Pendapatan bersih", "Jumlah aset lancar").
  label: ReactNode;
  // values are the sum per column (statementValues gives them for a model).
  values: Amounts;
  'data-testid'?: string;
}

// Subtotal is a sum with a line above its amounts (rule 1).
export function StatementSubtotal({ label, values, 'data-testid': testId }: StatementSubtotalProps) {
  const { level } = useLevel();
  return <AmountRow kind="subtotal" label={label} values={values} depth={level} testId={testId ?? 'statement-subtotal'} />;
}
