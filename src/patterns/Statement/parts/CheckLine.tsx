import { chakra, type HTMLChakraProps } from '@chakra-ui/react';
import type { ReactNode, Ref } from 'react';
import { icons } from '../../../icons';
import { useStatement } from '../context';
import { checkBalance, formatAmount } from '../format';
import type { Amounts } from '../model';

export interface StatementCheckLineProps extends HTMLChakraProps<'p'> {
  // a and b are the two totals that must be equal (total assets, total
  // liabilities and equity), per column.
  a: Amounts;
  b: Amounts;
  // balancedLabel replaces "Balanced: assets = liabilities + equity".
  balancedLabel?: ReactNode;
  ref?: Ref<HTMLParagraphElement>;
}

// CheckLine is the line under the balance sheet (rule 3): green with a tick
// when both totals are equal in every column, red with the difference and
// its column otherwise. Amounts within half a unit count as equal.
export function StatementCheckLine({ a, b, balancedLabel, css, ...rest }: StatementCheckLineProps) {
  const { styles, texts, columns } = useStatement();
  const check = checkBalance(a, b);
  const off = check.differences.findIndex((d) => d !== null && Math.abs(d) >= 0.5);
  const Icon = check.balanced ? icons.passed : icons.failed;
  return (
    <chakra.p css={[styles.check, css]} data-balanced={check.balanced} data-testid="statement-check" {...rest}>
      <Icon aria-hidden />
      <span>
        {check.balanced
          ? (balancedLabel ?? texts.text('balanced'))
          : texts.text('unbalanced', {
              amount: formatAmount(check.differences[off], texts.lang),
              column: columns[off]?.label ?? '',
            })}
      </span>
    </chakra.p>
  );
}
