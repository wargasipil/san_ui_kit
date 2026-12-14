import { chakra } from '@chakra-ui/react';
import type { CSSProperties, ReactNode } from 'react';
import { useDataTable } from '../context';
import type { RowKey } from '../logic';
import type { TreeRowView } from '../useTreeState';
import { TreeToggle } from './TreeToggle';

export interface TreeCellProps {
  row: unknown;
  rowKey: RowKey;
  node: TreeRowView;
  children: ReactNode;
}

// treeDepth sets the CSS variable the tree's looks indent by.
export const treeDepth = (depth: number) => ({ '--san-tree-depth': depth }) as CSSProperties;

// TreeCell is a tree row's first cell content: indented one step per level,
// the open/close chevron (or the same space), then the cell itself.
export function TreeCell({ row, rowKey, node, children }: TreeCellProps) {
  const { styles } = useDataTable();
  return (
    <chakra.div css={styles.treeCell} style={treeDepth(node.depth)} data-testid="tree-cell">
      <TreeToggle row={row} rowKey={rowKey} node={node} />
      <chakra.div css={styles.treeContent}>{children}</chakra.div>
    </chakra.div>
  );
}
