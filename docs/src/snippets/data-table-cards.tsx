import { Box } from '@chakra-ui/react';
import { type Column, DataTable, type RowKey, StatusBadge, type Status, textMatch, useT } from '@wargasipil/san-ui-kit';
import { useCallback, useMemo, useState } from 'react';
import type { DemoKey } from '../demoMessages';

// On a phone each row is a card. `card` on a column says where it goes:
// the title line, a muted meta line, a badge at the end, or nowhere.
interface Run {
  id: string;
  no: number;
  status: Status;
  took: number;
  workflow: DemoKey;
}

const statuses: Status[] = ['passed', 'running', 'failed', 'passed', 'warning'];
const initial: Run[] = Array.from({ length: 12 }, (_, i) => ({
  id: `run-${i + 1}`,
  no: i + 1,
  status: statuses[i % statuses.length],
  took: ((i * 37) % 120) + 4,
  workflow: i % 2 ? 'demo.run.threadsDaily' : 'demo.run.crawlVidara',
}));

export default function DataTableCards() {
  const { t } = useT<DemoKey>();
  const [rows, setRows] = useState(initial);
  const name = useCallback((r: Run) => `${t('demo.run.postThreads')} #${r.no}`, [t]);
  const columns = useMemo<Column<Run, 'id' | 'name' | 'status' | 'took' | 'workflow'>[]>(
    () => [
      { key: 'id', header: 'ID', value: (r) => r.id, card: 'hidden' },
      { key: 'name', header: t('demo.table.name'), value: name, card: 'title' },
      {
        key: 'status',
        header: t('demo.table.status'),
        value: (r) => r.status,
        cell: (r) => <StatusBadge status={r.status} size="sm" />,
        card: 'badge',
      },
      {
        key: 'took',
        header: t('demo.table.took'),
        numeric: true,
        value: (r) => r.took,
        cell: (r) => `${r.took}s`,
        card: 'meta',
      },
      { key: 'workflow', header: t('demo.table.workflow'), value: (r) => t(r.workflow), card: 'meta' },
    ],
    [t, name],
  );
  return (
    <Box p={{ base: '3', md: '6' }}>
      <DataTable.Root
        rows={rows}
        columns={columns}
        rowKey={(r) => r.id}
        search={textMatch((r) => [name(r), t(r.workflow)])}
        selectable
        onDeleteSelected={(keys: RowKey[]) => setRows((rs) => rs.filter((r) => !keys.includes(r.id)))}
        defaultSort={{ key: 'took' }}
        label={t('demo.runs')}
      />
    </Box>
  );
}
