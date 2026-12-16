import { AppShell, DataTable, icons, notify, PageHeader, type RowKey, textMatch, useT } from '@wargasipil/san-ui-kit';
import { useEffect, useMemo, useState } from 'react';
import { AppFrame } from '../../shared/AppFrame';
import { columnsOf, type RunColumn } from './columns';
import { deleteRuns, fetchRuns, type Run } from './data';
import type { RunsKey } from './messages';
import { NoRuns } from './parts/NoRuns';

// A list page: the page header with its main action and a "..." menu, then a
// DataTable with search, sort on every column, pages of 40, row selection and
// the two bulk deletes (each asks first and sends one request). While the
// runs load, the table shows skeleton rows; on phones it becomes cards, the
// sort sits in the filter button next to the search, and Run now (it starts
// a run, it adds nothing) is an icon in the top bar rather than the round +
// button.
export default function RunsPage() {
  const { t, n, lang } = useT<RunsKey>();
  const [runs, setRuns] = useState<Run[]>([]);
  const [loading, setLoading] = useState(true);
  const columns = useMemo(() => columnsOf({ t, lang }), [t, lang]);

  useEffect(() => {
    let live = true;
    fetchRuns().then((rows) => {
      if (!live) return;
      setRuns(rows);
      setLoading(false);
    });
    return () => {
      live = false;
    };
  }, []);

  const runNow = () => notify(t('runs.started'), 'success');

  const deleteSelected = async (keys: RowKey[]) => {
    await deleteRuns(keys.map(String));
    const gone = new Set(keys);
    setRuns((all) => all.filter((r) => !gone.has(r.id)));
    notify(n('runs.deleted', keys.length), 'success');
  };

  const deleteAll = async () => {
    await deleteRuns(runs.map((r) => r.id));
    setRuns([]);
    notify(t('runs.deletedAll'), 'success');
  };

  return (
    <AppFrame page="runs">
      <AppShell.Page>
        <PageHeader.Root>
          <PageHeader.Title>{t('runs.title')}</PageHeader.Title>
          <PageHeader.Description>{t('runs.description')}</PageHeader.Description>
          <PageHeader.Actions>
            <AppShell.PageActions
              phone="top"
              main={{ value: 'run', label: t('runs.runNow'), icon: <icons.run />, onSelect: runNow }}
              more={[
                {
                  value: 'export',
                  label: t('runs.exportCsv'),
                  icon: <icons.download />,
                  onSelect: () => notify(t('runs.exported'), 'success'),
                },
              ]}
            />
          </PageHeader.Actions>
        </PageHeader.Root>

        <DataTable.Root<Run, RunColumn>
          rows={runs}
          columns={columns}
          rowKey={(r) => r.id}
          defaultSort={{ key: 'started', desc: true }}
          search={textMatch((r) => [`#${r.no}`, t(r.workflow), t(`status.${r.status}`)])}
          selectable
          onDeleteSelected={deleteSelected}
          onDeleteAll={deleteAll}
          loading={loading}
          label={t('runs.label')}
        >
          <DataTable.Toolbar>
            <DataTable.Search />
            {/* Phones: the sort folds into the filter button next to the search. */}
            <DataTable.FilterSheet />
            <DataTable.Actions>
              <DataTable.SelectionInfo />
              <DataTable.DeleteSelected />
              <DataTable.DeleteAll />
            </DataTable.Actions>
          </DataTable.Toolbar>
          <DataTable.Table empty={<NoRuns onRun={runNow} />} />
          <DataTable.Pagination />
        </DataTable.Root>
      </AppShell.Page>
    </AppFrame>
  );
}
