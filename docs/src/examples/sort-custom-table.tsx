import { Table } from '@chakra-ui/react';
import { type SortValue, StatusBadge, useSort } from '@wargasipil/san-ui-kit';
import { useCallback } from 'react';
import { duration, makeRuns, type Run } from '../data';

type Key = 'name' | 'status' | 'duration';

const rows = makeRuns(8);

// useSort + SortHeader make your own Chakra table sortable, without DataTable.
export default function SortCustomTable() {
  // value must be stable (useCallback or module level), or the rows sort again on every render.
  const value = useCallback((r: Run, key: Key): SortValue => {
    if (key === 'duration') return r.durationMs;
    return r[key];
  }, []);
  const descFirst = useCallback((key: Key) => key === 'duration', []);
  const { sorted, header } = useSort(rows, { key: 'name', desc: false }, value, descFirst);

  return (
    <Table.ScrollArea borderWidth="1px" borderColor="border" rounded="md">
      <Table.Root size="sm">
        <Table.Header>
          <Table.Row>
            {header('name', 'Name')}
            {header('status', 'Status')}
            {header('duration', 'Duration', { end: true })}
          </Table.Row>
        </Table.Header>
        <Table.Body>
          {sorted.map((r) => (
            <Table.Row key={r.id}>
              <Table.Cell>{r.name}</Table.Cell>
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
