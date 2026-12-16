import { Text } from '@chakra-ui/react';
import { type Column, DataTable, type DataTableGroups, StatusBadge, useT } from '@wargasipil/san-ui-kit';
import { useMemo } from 'react';
import { duration, makeRuns, money, type Run, useRunName } from '../data';
import type { DemoKey } from '../demoMessages';

type Key = 'name' | 'duration' | 'cost';

const rows = makeRuns(30).filter((r) => ['failed', 'running', 'passed'].includes(r.status));

// groups puts the rows under heading rows: failed runs first. The sort works
// inside each group; each heading gets its group's rows for a count.
const byStatus: DataTableGroups<Run> = {
  of: (r) => r.status,
  order: ['failed', 'running', 'passed'],
  label: (status, inGroup) => (
    <>
      <StatusBadge status={status as Run['status']} size="sm" /> ({inGroup.length})
    </>
  ),
};

export default function DataTableGroups() {
  const { t } = useT<DemoKey>();
  const runName = useRunName();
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
      { key: 'duration', header: t('demo.table.duration'), numeric: true, value: (r) => r.durationMs, cell: (r) => duration(r.durationMs) },
      { key: 'cost', header: t('demo.table.cost'), numeric: true, value: (r) => r.cost, cell: (r) => money.format(r.cost) },
    ],
    [t, runName],
  );
  return (
    <DataTable.Root rows={rows} columns={columns} rowKey={(r) => r.id} groups={byStatus} label={t('demo.runs')}>
      <DataTable.Table />
    </DataTable.Root>
  );
}
