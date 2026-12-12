import { Button } from '@chakra-ui/react';
import {
  type Column,
  DataTable,
  icons,
  notify,
  type RowKey,
  StatusBadge,
  textMatch,
  useT,
} from '@wargasipil/san-ui-kit';
import { useMemo, useState } from 'react';
import { duration, makeRuns, type Run, sleep, useRunName } from '../data';
import type { DemoKey } from '../demoMessages';

type Key = 'name' | 'status' | 'duration';

// Selection with bulk delete, laid out from parts. Both deletes ask first
// and call back once with every key, so the app sends one request.
export default function DataTableSelection() {
  const { t, n } = useT<DemoKey>();
  const runName = useRunName();
  const [rows, setRows] = useState(() => makeRuns(48));
  const [loading, setLoading] = useState(false);
  const columns = useMemo<Column<Run, Key>[]>(
    () => [
      { key: 'name', header: t('demo.table.name'), value: runName },
      {
        key: 'status',
        header: t('demo.table.status'),
        value: (r) => r.status,
        cell: (r) => <StatusBadge status={r.status} size="sm" />,
      },
      {
        key: 'duration',
        header: t('demo.table.duration'),
        numeric: true,
        value: (r) => r.durationMs,
        cell: (r) => duration(r.durationMs),
      },
    ],
    [t, runName],
  );

  const deleteSelected = async (keys: RowKey[]) => {
    await sleep(600); // the request to the server
    const gone = new Set(keys);
    setRows((rs) => rs.filter((r) => !gone.has(r.id)));
    notify(n('demo.table.deleted', keys.length), 'success');
  };

  const reload = async () => {
    setLoading(true);
    await sleep(800);
    setRows(makeRuns(48));
    setLoading(false);
  };

  return (
    <DataTable.Root<Run, Key>
      rows={rows}
      columns={columns}
      rowKey={(r) => r.id}
      pageSize={8}
      search={textMatch((r) => [runName(r), r.status])}
      selectable
      defaultSelection={['run-0001', 'run-0002']}
      onDeleteSelected={deleteSelected}
      onDeleteAll={() => {
        setRows([]);
        notify(t('demo.table.deletedAll'), 'success');
      }}
      loading={loading}
      label={t('demo.runs')}
    >
      <DataTable.Toolbar>
        <DataTable.Search />
        <DataTable.Actions>
          <DataTable.SelectionInfo />
          <DataTable.DeleteSelected />
          <DataTable.DeleteAll />
          <Button size="sm" variant="outline" onClick={reload}>
            <icons.retry />
            {t('demo.table.reloadSample')}
          </Button>
        </DataTable.Actions>
      </DataTable.Toolbar>
      <DataTable.Table />
      <DataTable.Pagination />
    </DataTable.Root>
  );
}
