import { Table } from '@chakra-ui/react';
import { cellOf, useDataTable } from '../context';
import type { RowKey } from '../logic';
import type { TreeRowView } from '../useTreeState';
import { SelectRow } from './SelectRow';
import { TreeCell } from './TreeCell';

// GridRow is one row of the table: its checkbox, then a cell per column. In
// a tree (`node` given) the first column's cell is indented with the
// open/close chevron, and the row carries its depth (data-depth; aria-level is for treegrids only).
export function GridRow({ row, rowKey, node }: { row: unknown; rowKey: RowKey; node?: TreeRowView }) {
  const { columns, selectable, selected, onRowClick, styles } = useDataTable();
  return (
    <Table.Row
      data-selected={selected.has(rowKey) ? '' : undefined}
      onClick={onRowClick ? () => onRowClick(row) : undefined}
      cursor={onRowClick ? 'pointer' : undefined}
      data-depth={node?.depth}
      data-testid="data-row"
    >
      {selectable && (
        <Table.Cell css={styles.checkboxCell} onClick={(e) => e.stopPropagation()}>
          <SelectRow rowKey={rowKey} />
        </Table.Cell>
      )}
      {columns.map((c, i) => (
        <Table.Cell key={c.key} textAlign={c.numeric ? 'end' : undefined} w={c.width}>
          {node && i === 0 ? (
            <TreeCell row={row} rowKey={rowKey} node={node}>
              {cellOf(c, row)}
            </TreeCell>
          ) : (
            cellOf(c, row)
          )}
        </Table.Cell>
      ))}
    </Table.Row>
  );
}
