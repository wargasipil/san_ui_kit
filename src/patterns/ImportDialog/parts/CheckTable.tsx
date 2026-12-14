import { chakra, Table } from '@chakra-ui/react';
import { useImportUi } from '../context';
import type { ImportColumn, ImportRow } from '../types';
import { cellText, ImportRowStatus } from './RowStatus';

export interface ImportCheckTableProps {
  rows: readonly ImportRow[];
  columns: readonly ImportColumn[];
}

// CheckTable is the check step's table on desktop: the row's line in the
// file, the app's columns, then the status. It is open, as a DataTable in a
// white box (no card of its own), and wrong rows are tinted red. It needs
// no sorting or pages: it previews one file, in the file's order.
export function ImportCheckTable({ rows, columns }: ImportCheckTableProps) {
  const { styles, texts } = useImportUi();
  return (
    <chakra.div css={styles.tableWrap}>
      <Table.Root size="sm" data-testid="import-table">
        <Table.Header>
          <Table.Row>
            <Table.ColumnHeader css={styles.headCell}>{texts.text('colLine')}</Table.ColumnHeader>
            {columns.map((c) => (
              <Table.ColumnHeader key={c.key} css={styles.headCell} data-numeric={c.numeric ? '' : undefined}>
                {c.label}
              </Table.ColumnHeader>
            ))}
            <Table.ColumnHeader css={styles.headCell}>{texts.text('colStatus')}</Table.ColumnHeader>
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {rows.map((r) => (
            <Table.Row key={r.line} css={styles.row} data-status={r.status} data-testid={`import-row-${r.line}`}>
              <Table.Cell css={styles.cell} data-line="">
                {r.line}
              </Table.Cell>
              {columns.map((c) => (
                <Table.Cell
                  key={c.key}
                  css={styles.cell}
                  data-numeric={c.numeric ? '' : undefined}
                  data-mono={c.mono ? '' : undefined}
                >
                  {cellText(r.values[c.key])}
                </Table.Cell>
              ))}
              <Table.Cell css={styles.cell}>
                <ImportRowStatus row={r} />
              </Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table.Root>
    </chakra.div>
  );
}
