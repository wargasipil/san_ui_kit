import { chakra } from '@chakra-ui/react';
import type { ReactNode } from 'react';
import { indentStyle, type StatementOpenDetails, useStatement } from '../context';
import { formatAmount } from '../format';
import type { Amounts, StatementRowKind } from '../model';
import { ChangeCell } from './ChangeCell';

export interface AmountRowProps {
  kind: StatementRowKind;
  label: ReactNode;
  // values are the amounts per column; undefined leaves the cells empty (a
  // group heading while it is open).
  values?: Amounts;
  depth: number;
  // onOpen makes each amount a button that opens the transactions behind it.
  onOpen?(details: StatementOpenDetails): void;
  // labelCell replaces the label (a group's fold button).
  labelCell?: ReactNode;
  testId?: string;
}

// AmountRow is one row of the table: the label, indented by its depth, then
// one amount per column (negative in brackets), then the change. On phones
// the row is the label on the left and the amounts stacked on the right: the
// previous period's amount carries its column's name ("2025: "), a span
// shown only there (rule 7). A still copy (Statement.Print) has no buttons.
export function AmountRow({ kind, label, values, depth, onOpen, labelCell, testId }: AmountRowProps) {
  const { styles, texts, columns, change, still } = useStatement();
  const name = typeof label === 'string' ? label : '';
  const open = still ? undefined : onOpen;
  return (
    <chakra.tr css={styles.row} data-kind={kind} data-depth={depth} data-testid={testId}>
      <chakra.th scope="row" css={styles.labelCell} style={indentStyle(depth)}>
        {(!still && labelCell) || label}
      </chakra.th>
      {columns.map((column, index) => {
        const value = values?.[index] ?? null;
        const text = values ? formatAmount(value, texts.lang) : '';
        return (
          <chakra.td
            key={column.id}
            css={styles.amountCell}
            data-negative={value !== null && value < 0 ? '' : undefined}
            data-empty={values ? undefined : ''}
          >
            {values && index > 0 && (
              <chakra.span css={styles.compareLabel} data-testid="statement-compare-label">
                {column.label}:{' '}
              </chakra.span>
            )}
            {open && value !== null ? (
              <chakra.button
                type="button"
                css={styles.amountButton}
                aria-label={`${text}, ${texts.text('transactions', { label: name, column: column.label })}`}
                onClick={() => open({ label: name, column, index })}
              >
                {text}
              </chakra.button>
            ) : (
              text
            )}
          </chakra.td>
        );
      })}
      {change &&
        (values && kind !== 'section' ? (
          <ChangeCell current={values[0]} previous={values[1]} />
        ) : (
          <chakra.td css={styles.changeCell} data-empty="" />
        ))}
    </chakra.tr>
  );
}
