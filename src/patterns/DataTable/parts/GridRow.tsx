import { Table } from '@chakra-ui/react';
import { cellOf, useDataTable } from '../context';
import type { RowKey } from '../logic';
import { SelectRow } from './SelectRow';

// GridRow is one row of the table: its checkbox, then a cell per column.
export function GridRow({ row, rowKey }: { row: unknown; rowKey: RowKey }) {
  const { columns, selectable, selected, onRowClick, styles } = useDataTable();
  return (
    <Table.Row
      data-selected={selected.has(rowKey) ? '' : undefined}
      onClick={onRowClick ? () => onRowClick(row) : undefined}
      cursor={onRowClick ? 'pointer' : undefined}
      data-testid="data-row"
    >
      {selectable && (
        <Table.Cell css={styles.checkboxCell} onClick={(e) => e.stopPropagation()}>
          <SelectRow rowKey={rowKey} />
        </Table.Cell>
      )}
      {columns.map((c) => (
        <Table.Cell key={c.key} textAlign={c.numeric ? 'end' : undefined} w={c.width}>
          {cellOf(c, row)}
        </Table.Cell>
      ))}
    </Table.Row>
  );
}
