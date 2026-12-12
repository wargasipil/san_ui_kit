import { Text } from '@chakra-ui/react';
import { type Column, DataTable, StatusBadge, textMatch } from '@wargasipil/san-ui-kit';
import { duration, makeRuns, money, type Run } from '../data';

type Key = 'name' | 'status' | 'duration' | 'cost' | 'started';

// value is what a column sorts by; cell is what it shows. numeric columns
// align right and sort largest first.
const columns: Column<Run, Key>[] = [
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

const rows = makeRuns(95);

export default function DataTableBasic() {
  return (
    <DataTable<Run, Key>
      rows={rows}
      columns={columns}
      rowKey={(r) => r.id}
      initialSort={{ key: 'started', desc: true }}
      pageSize={10}
      search={textMatch((r) => [r.name, r.status, r.id])}
      label="Runs"
    />
  );
}
