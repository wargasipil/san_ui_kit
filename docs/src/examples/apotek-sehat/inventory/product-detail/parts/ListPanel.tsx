import { type Column, DataTable, DetailPage, type RowKey } from '@wargasipil/san-ui-kit';
import type { ReactNode } from 'react';

interface ListPanelProps<T> {
  // value is the tab the list belongs to.
  value: string;
  rows: readonly T[];
  columns: readonly Column<T>[];
  rowKey(row: T): RowKey;
  // label names the table for screen readers (the tab's label).
  label: string;
  search?(row: T, query: string): boolean;
  actions?: ReactNode;
  // onRowClick opens a row's own page (a manufacturer), where it has one.
  onRowClick?(row: T): void;
}

// ListPanel is a tab that holds a related list (guidelines section 5,
// "Detail pages", rule 7): a DataTable that sorts on every column, with a
// search box where the list can grow, cards on phones.
export function ListPanel<T>({ value, rows, columns, rowKey, label, search, actions, onRowClick }: ListPanelProps<T>) {
  return (
    <DetailPage.Panel value={value} actions={actions}>
      <DataTable.Root
        rows={rows}
        columns={columns}
        rowKey={rowKey}
        search={search}
        label={label}
        size="sm"
        onRowClick={onRowClick}
      />
    </DetailPage.Panel>
  );
}
