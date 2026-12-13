import { chakra } from '@chakra-ui/react';
import type { ReactNode, Ref } from 'react';
import { useStatement } from '../context';

export interface StatementColumnsProps {
  // children are the statement's rows (Group, Line, Subtotal, Total...).
  children?: ReactNode;
  ref?: Ref<HTMLDivElement>;
}

// Columns is the table of the statement: the column headings (this period,
// the previous one, the change), then the rows. From the md breakpoint on it
// scrolls sideways inside the card when it does not fit, the label column
// fixed on the left; the scroll area takes the keyboard focus so it can be
// scrolled without a mouse. On phones the rows stack in one column instead
// (styles/phone.ts), with nothing to scroll.
export function StatementColumns({ children, ref }: StatementColumnsProps) {
  const { styles, texts, columns, change } = useStatement();
  return (
    <chakra.div
      ref={ref}
      css={styles.scroll}
      role="region"
      aria-label={texts.text('scroll')}
      tabIndex={0}
      data-statement-scroll=""
      data-testid="statement-scroll"
    >
      <chakra.table css={styles.table} data-testid="statement-table">
        <thead>
          <tr>
            <chakra.th css={styles.headCell} data-label="" scope="col">
              <chakra.span srOnly>{texts.text('account')}</chakra.span>
            </chakra.th>
            {columns.map((c) => (
              <chakra.th key={c.id} css={styles.headCell} scope="col">
                {c.label}
              </chakra.th>
            ))}
            {change && (
              <chakra.th css={styles.headCell} data-change="" scope="col">
                {texts.text('change')}
              </chakra.th>
            )}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </chakra.table>
    </chakra.div>
  );
}
