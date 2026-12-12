import { chakra } from '@chakra-ui/react';
import { cellOf, useDataTable } from '../context';
import type { RowKey } from '../logic';
import type { AnyColumn } from '../types';
import { SelectRow } from './SelectRow';

export interface CardProps {
  row: unknown;
  rowKey: RowKey;
  // The columns by their card role (see Column.card).
  titles: AnyColumn[];
  metas: AnyColumn[];
  badges: AnyColumn[];
}

// Card is one row on a phone: its checkbox, the title, a muted "Header value"
// line per meta column, and the badges at the end.
export function Card({ row, rowKey, titles, metas, badges }: CardProps) {
  const { selectable, selected, onRowClick, styles } = useDataTable();
  return (
    <chakra.li
      css={styles.card}
      data-selected={selected.has(rowKey) ? '' : undefined}
      data-clickable={onRowClick ? '' : undefined}
      onClick={onRowClick ? () => onRowClick(row) : undefined}
      data-testid="data-card"
    >
      {selectable && (
        <chakra.div css={styles.cardCheck} onClick={(e) => e.stopPropagation()}>
          <SelectRow rowKey={rowKey} size="md" testId="card-checkbox" />
        </chakra.div>
      )}
      <chakra.div css={styles.cardMain}>
        {titles.map((c) => (
          <chakra.div key={c.key} css={styles.cardTitle}>
            {cellOf(c, row)}
          </chakra.div>
        ))}
        {metas.length > 0 && (
          <chakra.div css={styles.cardMeta}>
            {metas.map((c) => (
              <chakra.span key={c.key}>
                <chakra.span css={styles.cardMetaLabel}>{c.header}</chakra.span> {cellOf(c, row)}
              </chakra.span>
            ))}
          </chakra.div>
        )}
      </chakra.div>
      {badges.length > 0 && (
        <chakra.div css={styles.cardBadges}>
          {badges.map((c) => (
            <chakra.span key={c.key}>{cellOf(c, row)}</chakra.span>
          ))}
        </chakra.div>
      )}
    </chakra.li>
  );
}
