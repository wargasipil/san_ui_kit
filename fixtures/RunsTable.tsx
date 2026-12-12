import { Button, Text } from '@chakra-ui/react';
import {
  type Column,
  DataTable,
  type DataTableRootProps,
  notify,
  type RowKey,
  StatusBadge,
  textMatch,
  useT,
} from '@wargasipil/san-ui-kit';
import { PlusIcon } from 'lucide-react';
import { type ReactNode, useMemo, useState } from 'react';
import { duration, money, type Run, runName } from './runs';
import type { StoryKey } from './storyMessages';

// The DataTable setup shared by the DataTable and AppShell stories.

export type RunKey = 'name' | 'status' | 'duration' | 'cost' | 'started';

// useRunColumns is the runs' columns in the story's language.
export function useRunColumns(): Column<Run, RunKey>[] {
  const { t, lang } = useT<StoryKey>();
  return useMemo(
    () => [
      {
        key: 'name',
        header: t('story.runs.colName'),
        value: (r) => runName(r, t),
        cell: (r) => (
          <Text as="span" fontWeight="medium">
            {runName(r, t)}
          </Text>
        ),
      },
      {
        key: 'status',
        header: t('story.runs.colStatus'),
        value: (r) => r.status,
        cell: (r) => <StatusBadge status={r.status} size="sm" />,
        card: 'badge',
      },
      {
        key: 'duration',
        header: t('story.runs.colDuration'),
        numeric: true,
        value: (r) => r.durationMs,
        cell: (r) => duration(r.durationMs),
      },
      {
        key: 'cost',
        header: t('story.runs.colCost'),
        numeric: true,
        value: (r) => r.cost,
        cell: (r) => money(r.cost, lang),
      },
      {
        key: 'started',
        header: t('story.runs.colStarted'),
        value: (r) => r.started,
        cell: (r) => r.started.toISOString().slice(0, 16).replace('T', ' '),
      },
    ],
    [t, lang],
  );
}

// useRunSearch matches a run's name (in the story's language), status and id.
export function useRunSearch() {
  const { t } = useT<StoryKey>();
  return useMemo(() => textMatch<Run>((r) => [runName(r, t), r.status, r.id]), [t]);
}

export type RunsTableProps = Partial<Omit<DataTableRootProps<Run, RunKey>, 'rows'>> & {
  initialRows: Run[];
  // deletable turns on both delete buttons (default true).
  deletable?: boolean;
  // empty replaces the table's empty state.
  empty?: ReactNode;
};

// RunsTable owns its rows, so the delete actions really remove them.
export function RunsTable({ initialRows, deletable = true, empty, ...rest }: RunsTableProps) {
  const { t } = useT<StoryKey>();
  const columns = useRunColumns();
  const search = useRunSearch();
  const [rows, setRows] = useState(initialRows);
  const remove = (keys: RowKey[]) => {
    const gone = new Set(keys);
    setRows((rs) => rs.filter((r) => !gone.has(r.id)));
    notify(t('story.runs.deleted', { n: keys.length }), 'success');
  };
  return (
    <DataTable.Root<Run, RunKey>
      rows={rows}
      columns={columns}
      rowKey={(r) => r.id}
      defaultSort={{ key: 'started', desc: true }}
      search={search}
      label={t('story.runs')}
      onDeleteSelected={deletable ? (keys) => remove(keys) : undefined}
      onDeleteAll={
        deletable
          ? () => {
              setRows([]);
              notify(t('story.runs.deletedAll'), 'success');
            }
          : undefined
      }
      {...rest}
    >
      <DataTable.Toolbar>
        <DataTable.Search />
        <DataTable.Actions>
          <DataTable.SelectionInfo />
          <DataTable.DeleteSelected />
          <DataTable.DeleteAll />
          <Button size="sm" colorPalette="brand">
            <PlusIcon />
            {t('story.runs.newRun')}
          </Button>
        </DataTable.Actions>
      </DataTable.Toolbar>
      <DataTable.Table empty={empty} />
      <DataTable.Pagination />
    </DataTable.Root>
  );
}
