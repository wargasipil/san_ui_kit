import { chakra, type HTMLChakraProps } from '@chakra-ui/react';
import { type Ref, useCallback, useContext, useMemo, useState } from 'react';
import { useTexts } from '../../../i18n/context';
import { useSlotStyles } from '../../../theme/recipe';
import { StatementContext, type StatementState, StillContext } from '../context';
import { type StatementColumn, toggleFold } from '../model';
import type { statementRecipe } from '../Statement.recipe';
import { type StatementTranslations, statementTexts } from '../texts';

export interface StatementRootProps extends Omit<HTMLChakraProps<'div'>, 'columns'> {
  // columns are the amount columns: this period first, then the previous
  // one when comparing ({ id: '2026', label: '2026' }).
  columns: readonly StatementColumn[];
  // change adds the change column (the first column against the second),
  // used on the profit and loss. It needs two columns.
  change?: boolean;
  // folded / defaultFolded / onFoldedChange: the ids of the folded groups.
  folded?: readonly string[];
  defaultFolded?: readonly string[];
  onFoldedChange?(details: { folded: string[] }): void;
  // translations replaces the kit's texts ("in Rupiah", the balance check...).
  translations?: StatementTranslations;
  ref?: Ref<HTMLDivElement>;
}

// Root is the statement's card. It keeps which groups are folded and gives
// the parts the columns, the texts and the looks. Inside Statement.Print it
// is a still copy (`data-static`): no buttons, and never the phone layout.
export function StatementRoot({
  columns,
  change = false,
  folded: foldedProp,
  defaultFolded = [],
  onFoldedChange,
  translations,
  css,
  children,
  ...rest
}: StatementRootProps) {
  const texts = useTexts(statementTexts, translations);
  const styles = useSlotStyles<typeof statementRecipe>('sanStatement');
  const still = useContext(StillContext);
  const [own, setOwn] = useState<ReadonlySet<string>>(() => new Set(defaultFolded));
  const folded = useMemo(() => (foldedProp ? new Set(foldedProp) : own), [foldedProp, own]);
  const toggle = useCallback(
    (id: string) => {
      const next = toggleFold(folded, id);
      if (!foldedProp) setOwn(next);
      onFoldedChange?.({ folded: [...next] });
    },
    [folded, foldedProp, onFoldedChange],
  );
  const state = useMemo<StatementState>(
    () => ({ texts, columns, change: change && columns.length >= 2, styles, folded, toggle, still }),
    [texts, columns, change, styles, folded, toggle, still],
  );
  return (
    <StatementContext.Provider value={state}>
      <chakra.div css={[styles.root, css]} data-statement-root="" data-static={still ? '' : undefined} data-testid="statement" {...rest}>
        {children}
      </chakra.div>
    </StatementContext.Provider>
  );
}
