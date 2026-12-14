import { chakra } from '@chakra-ui/react';
import { Fragment } from 'react';
import { cellOf, useDataTable } from '../context';
import type { RowKey } from '../logic';
import type { AnyColumn } from '../types';
import type { TreeRowView } from '../useTreeState';
import { SelectRow } from './SelectRow';
import { treeDepth } from './TreeCell';
import { TreeToggle } from './TreeToggle';

export interface CardProps {
  row: unknown;
  rowKey: RowKey;
  // The columns by their card role (see Column.card).
  titles: AnyColumn[];
  metas: AnyColumn[];
  badges: AnyColumn[];
  values?: AnyColumn[];
  actions?: AnyColumn[];
  // node is the card's place in a tree (DataTable's `tree`).
  node?: TreeRowView;
}

// Card is one row on a phone: its checkbox, the title, a muted "Header value"
// line per meta column, and at the end the main number (value columns) above
// the badges; the row's main action (action columns) fills a row under it.
// A value or action cell that renders nothing leaves no space. In a tree the card is
// indented one step per level with a thin rail per level on its left, and a
// parent's open/close chevron sits before the title (the indent already
// shows the level, so a card without children keeps no empty space).
export function Card({ row, rowKey, titles, metas: allMetas, badges, values = [], actions = [], node }: CardProps) {
  const { selectable, selected, onRowClick, styles } = useDataTable();
  // A meta column with nothing to show (no cell, an empty value) leaves the line.
  const metas = allMetas.filter((c) => c.cell !== undefined || cellOf(c, row) !== '');
  const ends = [...values, ...badges];
  const shown = (c: AnyColumn) => {
    const v = cellOf(c, row);
    return v !== null && v !== undefined && v !== false && v !== '';
  };
  const acts = actions.filter(shown);
  return (
    <chakra.li
      css={styles.card}
      data-selected={selected.has(rowKey) ? '' : undefined}
      data-clickable={onRowClick ? '' : undefined}
      data-tree={node ? '' : undefined}
      data-value={values.length > 0 ? '' : undefined}
      style={node ? treeDepth(node.depth) : undefined}
      data-depth={node?.depth}
      onClick={onRowClick ? () => onRowClick(row) : undefined}
      data-testid="data-card"
    >
      {selectable && (
        <chakra.div css={styles.cardCheck} onClick={(e) => e.stopPropagation()}>
          <SelectRow rowKey={rowKey} size="md" testId="card-checkbox" />
        </chakra.div>
      )}
      {node?.hasChildren && <TreeToggle row={row} rowKey={rowKey} node={node} touch />}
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
      {ends.length > 0 && (
        <chakra.div css={styles.cardBadges}>
          {values.map((c) => (
            <chakra.span key={c.key} css={styles.cardValue} data-testid="card-value">
              {cellOf(c, row)}
            </chakra.span>
          ))}
          {badges.map((c) => (
            <chakra.span key={c.key}>{cellOf(c, row)}</chakra.span>
          ))}
        </chakra.div>
      )}
      {acts.length > 0 && (
        <chakra.div css={styles.cardActions} onClick={(e) => e.stopPropagation()} data-testid="card-action">
          {acts.map((c) => (
            <Fragment key={c.key}>{cellOf(c, row)}</Fragment>
          ))}
        </chakra.div>
      )}
    </chakra.li>
  );
}
