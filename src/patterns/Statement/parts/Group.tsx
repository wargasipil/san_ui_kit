import { chakra } from '@chakra-ui/react';
import type { ReactNode } from 'react';
import { icons } from '../../../icons';
import { LevelContext, useLevel, useStatement } from '../context';
import type { Amounts } from '../model';
import { AmountRow } from './AmountRow';

export interface StatementGroupProps {
  // id keeps the group's fold state (Root's folded / onFoldedChange).
  id: string;
  // label is the group's heading ("Pendapatan", "Aset lancar").
  label: string;
  // values are the group's sum per column, shown on the heading while the
  // group is folded (statementValues gives them for a model).
  values?: Amounts;
  // children are its accounts and its subtotal.
  children?: ReactNode;
}

// Group is a foldable heading with its accounts (rule 2): its button opens
// and folds it; folded, the heading shows the group's sum. Its accounts sit
// one step in, its subtotal at the heading's step. In a still copy
// (Statement.Print) the heading is plain text: no button, no chevron.
export function StatementGroup({ id, label, values, children }: StatementGroupProps) {
  const { styles, folded, toggle, still } = useStatement();
  const parent = useLevel();
  const level = parent.inGroup ? parent.level + 1 : parent.level;
  const isFolded = !still && folded.has(id);
  return (
    <>
      <AmountRow
        kind="group"
        label={label}
        values={isFolded ? values : undefined}
        depth={level}
        testId={`statement-group-${id}`}
        labelCell={
          <chakra.button
            type="button"
            css={styles.groupButton}
            aria-expanded={!isFolded}
            onClick={() => toggle(id)}
            data-statement-fold=""
            data-testid={`statement-fold-${id}`}
          >
            <icons.expand aria-hidden />
            {label}
          </chakra.button>
        }
      />
      {!isFolded && <LevelContext.Provider value={{ level, inGroup: true }}>{children}</LevelContext.Provider>}
    </>
  );
}
