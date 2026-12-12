import { Text } from '@chakra-ui/react';
import { type Column, DataTable, StatusBadge, textMatch, useT } from '@wargasipil/san-ui-kit';
import { useMemo } from 'react';
import { duration, makeRuns, money, type Run, useRunName } from '../data';
import type { DemoKey } from '../demoMessages';

type Key = 'name' | 'status' | 'duration' | 'cost' | 'started';

const rows = makeRuns(95);

// DataTable.Root without children renders the standard layout: the search
// box, the table and the pagination.
export default function DataTableBasic() {
  const { t } = useT<DemoKey>();
  const runName = useRunName();
  // value is what a column sorts by; cell is what it shows. numeric columns
  // align right and sort largest first. Headers are the app's own texts.
  const columns = useMemo<Column<Run, Key>[]>(
    () => [
      {
        key: 'name',
        header: t('demo.table.name'),
        value: runName,
        cell: (r) => (
          <Text as="span" fontWeight="medium">
            {runName(r)}
          </Text>
        ),
      },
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
      {
        key: 'cost',
        header: t('demo.table.cost'),
        numeric: true,
        value: (r) => r.cost,
        cell: (r) => money.format(r.cost),
      },
      {
        key: 'started',
        header: t('demo.table.started'),
        value: (r) => r.started,
        cell: (r) => r.started.toISOString().slice(0, 16).replace('T', ' '),
      },
    ],
    [t, runName],
  );

  return (
    <DataTable.Root<Run, Key>
      rows={rows}
      columns={columns}
      rowKey={(r) => r.id}
      defaultSort={{ key: 'started', desc: true }}
      pageSize={10}
      search={textMatch((r) => [runName(r), r.status, r.id])}
      label={t('demo.runs')}
    />
  );
}
