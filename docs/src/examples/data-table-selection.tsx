import { Button } from '@chakra-ui/react';
import { type Column, DataTable, notify, type RowKey, StatusBadge, textMatch } from '@wargasipil/san-ui-kit';
import { RotateCcwIcon } from 'lucide-react';
import { useState } from 'react';
import { duration, makeRuns, type Run, sleep } from '../data';

type Key = 'name' | 'status' | 'duration';

const columns: Column<Run, Key>[] = [
  { key: 'name', header: 'Name', value: (r) => r.name },
  { key: 'status', header: 'Status', value: (r) => r.status, cell: (r) => <StatusBadge status={r.status} size="sm" /> },
  { key: 'duration', header: 'Duration', numeric: true, value: (r) => r.durationMs, cell: (r) => duration(r.durationMs) },
];

// Selection with bulk delete. Both deletes ask first and call back once
// with every key, so the app sends one request.
export default function DataTableSelection() {
  const [rows, setRows] = useState(() => makeRuns(48));
  const [loading, setLoading] = useState(false);

  const deleteSelected = async (keys: RowKey[]) => {
    await sleep(600); // the request to the server
    const gone = new Set(keys);
    setRows((rs) => rs.filter((r) => !gone.has(r.id)));
    notify(`Deleted ${keys.length} rows`, 'success');
  };

  const reload = async () => {
    setLoading(true);
    await sleep(800);
    setRows(makeRuns(48));
    setLoading(false);
  };

  return (
    <DataTable<Run, Key>
      rows={rows}
      columns={columns}
      rowKey={(r) => r.id}
      pageSize={8}
      search={textMatch((r) => [r.name, r.status])}
      selectable
      defaultSelected={['run-0001', 'run-0002']}
      onDeleteSelected={deleteSelected}
      onDeleteAll={() => {
        setRows([]);
        notify('Deleted all rows', 'success');
      }}
      loading={loading}
      label="Runs"
      toolbar={
        <Button size="sm" variant="outline" onClick={reload}>
          <RotateCcwIcon />
          Reload sample
        </Button>
      }
    />
  );
}
