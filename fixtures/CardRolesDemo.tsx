import { Button } from '@chakra-ui/react';
import { type Column, DataTable, notify, StatusBadge, useT } from '@wargasipil/san-ui-kit';
import { RotateCcwIcon } from 'lucide-react';
import { useMemo } from 'react';
import { money, type Run, runName } from './runs';
import type { StoryKey } from './storyMessages';

type Key = 'name' | 'cost' | 'status' | 'again';

// CardRolesDemo shows the phone card roles 'value' and 'action': each card
// has the run's name with its cost at the end of the title line, the status
// badge under the cost, and a failed run's "Run again" as a full-width
// button under the card. A row click and the button each show a toast.
export function CardRolesDemo({ rows }: { rows: Run[] }) {
  const { t, lang } = useT<StoryKey>();
  const columns = useMemo<Column<Run, Key>[]>(
    () => [
      { key: 'name', header: t('story.runs.colName'), value: (r) => runName(r, t), card: 'title' },
      { key: 'cost', header: t('story.runs.colCost'), value: (r) => r.cost, cell: (r) => money(r.cost, lang), numeric: true, card: 'value' },
      {
        key: 'status',
        header: t('story.runs.colStatus'),
        value: (r) => r.status,
        cell: (r) => <StatusBadge status={r.status} size="sm" />,
        card: 'badge',
      },
      {
        key: 'again',
        header: '',
        sortable: false,
        cell: (r) =>
          r.status === 'failed' ? (
            <Button size="sm" variant="outline" onClick={() => notify(t('story.shell.runAgain'), 'info', runName(r, t))}>
              <RotateCcwIcon />
              {t('story.shell.runAgain')}
            </Button>
          ) : null,
        card: 'action',
      },
    ],
    [t, lang],
  );
  return (
    <DataTable.Root<Run, Key>
      rows={rows}
      columns={columns}
      rowKey={(r) => r.id}
      label={t('story.runs')}
      onRowClick={(r) => notify(runName(r, t), 'success')}
    >
      <DataTable.Table />
    </DataTable.Root>
  );
}
