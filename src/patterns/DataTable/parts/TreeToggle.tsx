import { chakra, IconButton } from '@chakra-ui/react';
import { icons } from '../../../icons';
import { nameOf, useDataTable } from '../context';
import type { RowKey } from '../logic';
import type { TreeRowView } from '../useTreeState';

export interface TreeToggleProps {
  row: unknown;
  rowKey: RowKey;
  node: TreeRowView;
  // touch makes it a 44 px target (phones' cards).
  touch?: boolean;
}

// TreeToggle is the chevron before a parent row's first cell (DataTable's
// `tree`): right when closed, down when open, named "Expand <name>" /
// "Collapse <name>". A row without children gets an empty box of the same
// size, so names line up. A click on it never opens the row.
export function TreeToggle({ row, rowKey, node, touch }: TreeToggleProps) {
  const { columns, toggleOpen, texts, styles } = useDataTable();
  const size = touch ? '' : undefined;
  if (!node.hasChildren) return <chakra.span css={styles.treeSpacer} data-touch={size} aria-hidden="true" />;
  return (
    <IconButton
      variant="ghost"
      size="2xs"
      css={styles.treeToggle}
      data-touch={size}
      data-open={node.open ? '' : undefined}
      aria-expanded={node.open}
      aria-label={texts.text(node.open ? 'collapse' : 'expand', { name: nameOf(columns, row) })}
      onClick={(e) => {
        e.stopPropagation();
        toggleOpen(rowKey);
      }}
      data-testid="tree-toggle"
    >
      <icons.next />
    </IconButton>
  );
}
