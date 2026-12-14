import { chakra } from '@chakra-ui/react';
import { Fragment, useMemo } from 'react';
import { isSortable, useDataTable } from '../context';
import { type CardRole, cardRoles, groupStarts } from '../logic';
import type { DataTableTableProps } from '../types';
import { BulkBar } from './BulkBar';
import { Card } from './Card';
import { SelectPage } from './SelectPage';
import { SkeletonCards } from './SkeletonCards';
import { SortMenu } from './SortMenu';
import { TableState } from './TableState';

// Cards is the table on phones: one card per row, a row above them with
// select-all and the sort menu, and the bulk bar while rows are selected.
// With `groups`, a heading starts each group's cards; with `tree`, cards nest (Card).
export function Cards({ empty, css, ...rest }: DataTableTableProps) {
  const t = useDataTable();
  const { columns, pageRows, pageKeys, pageGroups, styles } = t;
  const starts = pageGroups ? groupStarts(pageGroups) : [];
  const roles = useMemo(() => cardRoles(columns), [columns]);
  const layout = useMemo(() => {
    const byRole = (role: CardRole) => columns.filter((c) => roles.get(c.key) === role);
    return {
      titles: byRole('title'),
      metas: byRole('meta'),
      badges: byRole('badge'),
      values: byRole('value'),
      actions: byRole('action'),
    };
  }, [columns, roles]);
  const noRows = t.sortedCount === 0;
  // blank: still loading with nothing to show yet, or loading gave up.
  const blank = t.loading && (t.load.timedOut || t.rows.length === 0);
  // With a FilterSheet (phones) sorting lives in the sheet: no sort menu here.
  const sortHere = !t.filterSheet && columns.some(isSortable);
  const hasBar = !noRows && !blank && (t.selectable || sortHere);
  return (
    <chakra.div css={[styles.cards, css]} data-testid="data-cards" {...rest}>
      {hasBar && (
        <chakra.div css={styles.cardsBar}>
          {t.selectable && <SelectPage size="md" showLabel />}
          {sortHere && <SortMenu />}
        </chakra.div>
      )}
      {t.load.show ? (
        <SkeletonCards />
      ) : blank ? null : noRows ? (
        <chakra.div css={styles.cardsState}>
          <TableState empty={empty} />
        </chakra.div>
      ) : (
        <chakra.ul css={styles.cardList} aria-label={t.label} aria-busy={t.load.show || undefined}>
          {pageRows.map((row, i) => (
            <Fragment key={pageKeys[i]}>
              {starts[i] && pageGroups && (
                <chakra.li css={styles.cardGroup} data-testid="data-group">
                  {t.groupLabel?.(pageGroups[i])}
                </chakra.li>
              )}
              <Card row={row} rowKey={pageKeys[i]} node={t.pageTree?.[i]} {...layout} />
            </Fragment>
          ))}
        </chakra.ul>
      )}
      <BulkBar />
    </chakra.div>
  );
}
