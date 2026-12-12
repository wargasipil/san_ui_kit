import { Button, Text } from '@chakra-ui/react';
import { PlusIcon } from 'lucide-react';
import { useState } from 'react';
import { type Column, DataTable, type DataTableProps, notify, type RowKey, StatusBadge, textMatch } from '../src';
import { duration, money, type Run } from './data';

// The DataTable setup shared by the DataTable and AppShell stories.

export type RunKey = 'name' | 'status' | 'duration' | 'cost' | 'started';

export const runColumns: Column<Run, RunKey>[] = [
  {
    key: 'name',
    header: 'Name',
    value: (r) => r.name,
    cell: (r) => (
      <Text as="span" fontWeight="medium">
        {r.name}
      </Text>
    ),
  },
  { key: 'status', header: 'Status', value: (r) => r.status, cell: (r) => <StatusBadge status={r.status} size="sm" /> },
  { key: 'duration', header: 'Duration', numeric: true, value: (r) => r.durationMs, cell: (r) => duration(r.durationMs) },
  { key: 'cost', header: 'Cost', numeric: true, value: (r) => r.cost, cell: (r) => money.format(r.cost) },
  {
    key: 'started',
    header: 'Started',
    value: (r) => r.started,
    cell: (r) => r.started.toISOString().slice(0, 16).replace('T', ' '),
  },
];

export const runSearch = textMatch<Run>((r) => [r.name, r.status, r.id]);

type Props = Partial<DataTableProps<Run, RunKey>> & { initialRows: Run[] };

// RunsTable owns its rows, so the delete actions really remove them.
export function RunsTable({ initialRows, ...rest }: Props) {
  const [rows, setRows] = useState(initialRows);
  const remove = (keys: RowKey[]) => {
    const gone = new Set(keys);
    setRows((rs) => rs.filter((r) => !gone.has(r.id)));
    notify(`Deleted ${keys.length} rows`, 'success');
  };
  return (
    <DataTable<Run, RunKey>
      rows={rows}
      columns={runColumns}
      rowKey={(r) => r.id}
      initialSort={{ key: 'started', desc: true }}
      search={runSearch}
      label="Runs"
      onDeleteSelected={(keys) => remove(keys)}
      onDeleteAll={() => {
        setRows([]);
        notify('Deleted all rows', 'success');
      }}
      toolbar={
        <Button size="sm" colorPalette="brand">
          <PlusIcon />
          New run
        </Button>
      }
      {...rest}
    />
  );
}
