import { useLevel } from '../context';
import { AmountRow } from './AmountRow';
import type { StatementSubtotalProps } from './Subtotal';

export type StatementTotalProps = StatementSubtotalProps;

// Total is a final total (Laba bersih, JUMLAH ASET): a line above and a
// double underline (rule 1).
export function StatementTotal({ label, values, 'data-testid': testId }: StatementTotalProps) {
  const { level } = useLevel();
  return <AmountRow kind="total" label={label} values={values} depth={level} testId={testId ?? 'statement-total'} />;
}
