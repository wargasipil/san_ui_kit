import { Table } from '@chakra-ui/react';
import { type SortValue, StatusBadge, useSort, useT } from '@wargasipil/san-ui-kit';
import { useCallback } from 'react';
import { duration, makeRuns, type Run, useRunName } from '../data';
import type { DemoKey } from '../demoMessages';

type Key = 'name' | 'status' | 'duration';

const rows = makeRuns(8);

// useSort + SortHeader make your own Chakra table sortable, without DataTable.
export default function SortCustomTable() {
  const { t } = useT<DemoKey>();
  const runName = useRunName();
  // value must be stable (useCallback or module level), or the rows sort again on every render.
  const value = useCallback(
    (r: Run, key: Key): SortValue => {
      if (key === 'name') return runName(r);
      if (key === 'duration') return r.durationMs;
      return r[key];
    },
    [runName],
  );
  const descFirst = useCallback((key: Key) => key === 'duration', []);
  const { sorted, header } = useSort(rows, { key: 'name', desc: false }, value, descFirst);

  return (
    <Table.ScrollArea borderWidth="1px" borderColor="border" rounded="md">
      <Table.Root size="sm">
        <Table.Header>
          <Table.Row>
            {header('name', t('demo.table.name'))}
            {header('status', t('demo.table.status'))}
            {header('duration', t('demo.table.duration'), { end: true })}
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {sorted.map((r) => (
            <Table.Row key={r.id}>
              <Table.Cell>{runName(r)}</Table.Cell>
              <Table.Cell>
                <StatusBadge status={r.status} size="sm" />
              </Table.Cell>
              <Table.Cell textAlign="end">{duration(r.durationMs)}</Table.Cell>
            </Table.Row>
          ))}
        </Table.Body>
      </Table.Root>
    </Table.ScrollArea>
  );
}
