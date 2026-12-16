import { Button, SimpleGrid } from '@chakra-ui/react';
import { AppShell, icons, notify, PageHeader, Stat, useT } from '@wargasipil/san-ui-kit';
import { useMemo } from 'react';
import { AppFrame } from '../../shared/AppFrame';
import { activity, lastDays } from './data';
import type { DashKey } from './messages';
import { ActivityList } from './parts/ActivityList';
import { Panel } from './parts/Panel';
import { RunsChart } from './parts/RunsChart';

// A dashboard: the key numbers as Stat tiles (with their change and which
// direction is good), a chart in the kit's chart colours and the recent
// activity. Two columns from `lg` on, one on phones.
export default function DashboardPage() {
  const { t } = useT<DashKey>();
  const days = useMemo(() => lastDays(), []);

  return (
    <AppFrame page="home">
      <AppShell.Page>
        <PageHeader.Root>
          <PageHeader.Title>{t('dash.title')}</PageHeader.Title>
          <PageHeader.Description>{t('dash.description')}</PageHeader.Description>
          <PageHeader.Actions>
            <AppShell.PageActions
              main={{
                value: 'new',
                label: t('dash.newWorkflow'),
                icon: <icons.add />,
                onSelect: () => notify(t('dash.created'), 'success'),
              }}
            />
          </PageHeader.Actions>
        </PageHeader.Root>

        <SimpleGrid columns={{ base: 2, lg: 4 }} gap="3" mb="5">
          <Stat label={t('dash.runsToday')} value="42" delta={t('dash.vsYesterday', { n: 5 })} trend="up" />
          <Stat label={t('dash.failed')} value="2" delta={t('dash.failedDelta', { n: 3 })} trend="down" goodWhen="down" />
          <Stat label={t('dash.posts')} value="9" />
          <Stat label={t('dash.remotes')} value="2" unit="/ 2" />
        </SimpleGrid>

        <SimpleGrid columns={{ base: 1, lg: 5 }} gap="5">
          <Panel title={t('dash.chartTitle')} hint={t('dash.chartHint')} gridColumn={{ lg: 'span 3' }}>
            <RunsChart days={days} />
          </Panel>
          <Panel
            title={t('dash.activity')}
            gridColumn={{ lg: 'span 2' }}
            action={
              <Button variant="ghost" size="sm" colorPalette="brand" onClick={() => notify(t('dash.seeAll'), 'info')}>
                {t('dash.seeAll')}
                <icons.next />
              </Button>
            }
          >
            <ActivityList items={activity} />
          </Panel>
        </SimpleGrid>
      </AppShell.Page>
    </AppFrame>
  );
}
