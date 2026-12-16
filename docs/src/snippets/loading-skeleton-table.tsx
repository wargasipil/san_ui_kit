import { Button } from '@chakra-ui/react';
import {
  type Column,
  DataTable,
  icons,
  notify,
  StatusBadge,
  textMatch,
  useT,
  withTimeout,
} from '@wargasipil/san-ui-kit';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { duration, makeRuns, type Run, sleep, useRunName } from '../data';
import type { DemoKey } from '../demoMessages';

type Key = 'name' | 'status' | 'duration';

// The page opens with skeleton rows; Reload goes back to the skeleton (a
// refresh the user starts); "Fail the next load" shows the load error toast,
// with "Try again", while the table area stays empty.
export default function LoadingSkeletonTable() {
  const { t } = useT<DemoKey>();
  const runName = useRunName();
  const [rows, setRows] = useState<Run[]>([]);
  const [loading, setLoading] = useState(true);
  const [failNext, setFailNext] = useState(false);
  const [failed, setFailed] = useState(false);
  const columns = useMemo<Column<Run, Key>[]>(
    () => [
      { key: 'name', header: t('demo.table.name'), value: runName },
      {
        key: 'status',
        header: t('demo.table.status'),
        value: (r) => r.status,
        cell: (r) => <StatusBadge status={r.status} size="sm" />,
        card: 'badge',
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

  const load = useCallback(async () => {
    setLoading(true);
    setFailed(false);
    try {
      const next = await withTimeout(async () => {
        await sleep(1200); // the request to the server
        if (failNext) throw Object.assign(new Error(t('demo.error.noAnswer')), { status: 503 });
        return makeRuns(24);
      });
      setRows(next);
    } catch (error) {
      setRows([]);
      setFailed(true);
      notify.loadError({ title: t('demo.runs.loadFailed'), error, onRetry: () => void load() });
    } finally {
      setLoading(false);
      setFailNext(false);
    }
  }, [failNext, t]);

  // Load once when the page opens.
  useEffect(() => {
    void load();
  }, []);

  return (
    <DataTable.Root<Run, Key>
      rows={rows}
      columns={columns}
      rowKey={(r) => r.id}
      pageSize={6}
      search={textMatch((r) => [runName(r), r.status])}
      loading={loading}
      label={t('demo.runs')}
    >
      <DataTable.Toolbar>
        <DataTable.Search />
        <DataTable.Actions>
          <Button size="sm" variant="outline" onClick={() => setFailNext(true)} disabled={failNext}>
            {t('demo.loading.failNext')}
          </Button>
          <Button size="sm" variant="outline" onClick={() => void load()} disabled={loading}>
            <icons.retry />
            {t('demo.reload')}
          </Button>
        </DataTable.Actions>
      </DataTable.Toolbar>
      {/* After a failed load the area stays empty (no "Nothing here yet"). */}
      <DataTable.Table empty={failed ? null : undefined} />
      <DataTable.Pagination />
    </DataTable.Root>
  );
}
