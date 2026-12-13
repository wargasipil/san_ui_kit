import { Table } from '@chakra-ui/react';
import { isSortable, useDataTable } from '../context';
import { SortHeader } from '../sort';
import type { DataTableTableProps } from '../types';
import { GridRow } from './GridRow';
import { SelectPage } from './SelectPage';
import { SkeletonRows } from './SkeletonRows';
import { TableState } from './TableState';

// Grid is the table from `md` on: sortable headers, select-all on the page,
// the page's rows, or the empty or no-match state in one cell. While rows
// load (after 300 ms) it shows skeleton rows, also over rows already shown
// (a refresh the user started); a load past 30 s leaves the body empty.
export function Grid({ empty, css, ...rest }: DataTableTableProps) {
  const t = useDataTable();
  const { columns, pageRows, pageKeys, styles } = t;
  const colCount = columns.length + (t.selectable ? 1 : 0);
  // blank: still loading with nothing to show yet, or loading gave up.
  const blank = t.loading && (t.load.timedOut || t.rows.length === 0);
  return (
    <Table.ScrollArea css={[styles.scrollArea, css]} {...rest}>
      <Table.Root
        size={t.size}
        interactive={!!t.onRowClick}
        aria-label={t.label}
        aria-busy={t.load.show || undefined}
        css={styles.table}
      >
        <Table.Header>
          <Table.Row css={styles.headerRow}>
            {t.selectable && (
              <Table.ColumnHeader css={[styles.columnHeader, styles.checkboxCell]}>
                <SelectPage />
              </Table.ColumnHeader>
            )}
            {columns.map((c) =>
              isSortable(c) ? (
                <SortHeader
                  key={c.key}
                  label={c.header}
                  end={c.numeric}
                  width={c.width}
                  active={t.sort?.key === c.key}
                  desc={t.sort?.desc ?? false}
                  onClick={() => t.toggleSort(c.key)}
                />
              ) : (
                <Table.ColumnHeader
                  key={c.key}
                  textAlign={c.numeric ? 'end' : undefined}
                  w={c.width}
                  css={styles.columnHeader}
                >
                  {c.header}
                </Table.ColumnHeader>
              ),
            )}
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {t.load.show ? (
            <SkeletonRows />
          ) : blank ? null : t.sortedCount === 0 ? (
            <Table.Row>
              <Table.Cell colSpan={colCount}>
                <TableState empty={empty} />
              </Table.Cell>
            </Table.Row>
          ) : (
            pageRows.map((row, i) => <GridRow key={pageKeys[i]} row={row} rowKey={pageKeys[i]} />)
          )}
        </Table.Body>
      </Table.Root>
    </Table.ScrollArea>
  );
}
