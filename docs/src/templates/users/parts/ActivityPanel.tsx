import { DataTable, DetailPage, EmptyState, SearchInput, textMatch, useT } from '@wargasipil/san-ui-kit';
import { ActivityIcon } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { Activity } from '../activity';
import { type ActivityColumn, activityColumns } from '../activityColumns';
import type { User } from '../data';
import type { UserKey } from '../messages';
import { activityDetail } from '../words';

// ActivityPanel is the Activity tab (Detail pages rule 7): the person's
// recent actions, newest first, in a DataTable with its search box beside
// the tab's title.
export function ActivityPanel({ u, rows }: { u: User; rows: readonly Activity[] }) {
  const { t, lang } = useT<UserKey>();
  const [query, setQuery] = useState('');
  const columns = useMemo(() => activityColumns({ t, lang }), [t, lang]);

  return (
    <DetailPage.Panel
      value="activity"
      actions={
        rows.length > 0 && (
          <SearchInput
            size="sm"
            w={{ base: 'full', md: '60' }}
            value={query}
            onValueChange={({ value }) => setQuery(value)}
            placeholder={t('user.act.search')}
            aria-label={t('user.act.search')}
          />
        )
      }
    >
      <DataTable.Root<Activity, ActivityColumn>
        rows={rows}
        columns={columns}
        rowKey={(a) => a.id}
        defaultSort={{ key: 'at', desc: true }}
        search={textMatch((a) => [t(`user.act.kind.${a.kind}`), activityDetail(a, t, lang)])}
        query={query}
        onQueryChange={({ query: q }) => setQuery(q)}
        label={t('user.act.label', { name: u.name })}
        size="sm"
      >
        <DataTable.Table
          empty={
            <EmptyState.Root size="sm">
              <EmptyState.Indicator>
                <ActivityIcon />
              </EmptyState.Indicator>
              <EmptyState.Title>{t('user.act.empty')}</EmptyState.Title>
              <EmptyState.Description>{t('user.act.emptyHint')}</EmptyState.Description>
            </EmptyState.Root>
          }
        />
        <DataTable.Pagination />
      </DataTable.Root>
    </DetailPage.Panel>
  );
}
