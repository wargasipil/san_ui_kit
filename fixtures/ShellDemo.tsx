import { Button, SimpleGrid, Stack } from '@chakra-ui/react';
import {
  AccountPage,
  AppShell,
  findMenuItem,
  icons,
  normalizeMenu,
  NotificationBell,
  type NotificationItem,
  NotificationsPage,
  notify,
  PageHeader,
  Stat,
  useT,
} from '@wargasipil/san-ui-kit';
import { DownloadIcon, PlayIcon, Trash2Icon } from 'lucide-react';
import { useMemo, useState } from 'react';
import { makeRuns } from './runs';
import { RunsTable } from './RunsTable';
import {
  DemoIcon,
  demoAccount,
  demoAccountLinks,
  demoMenu,
  demoNotifications,
  demoNotificationTypes,
  demoNow,
  markRead,
  withChoices,
} from './shell';
import type { StoryKey } from './storyMessages';

// ShellDemo is a small app on AppShell for the stories: a list page, a child
// page, a form page, the Notifications page and the Account page, routed in
// state (the kit does no routing).

export type ShellView = 'list' | 'child' | 'form' | 'notifications' | 'account';

export interface ShellDemoProps {
  // page is the current page's menu value.
  page?: string;
  view?: ShellView;
  collapsed?: boolean;
  notifications?: NotificationItem[];
  // title is the list page's AppShell.Page title (default: the menu label).
  title?: string | false;
}

const runs = makeRuns(24);

export function ShellDemo({
  page = 'runs-failed',
  view: firstView = 'list',
  collapsed,
  notifications,
  title,
}: ShellDemoProps) {
  const { t } = useT<StoryKey>();
  const menu = useMemo(() => demoMenu(t), [t]);
  const groups = useMemo(() => normalizeMenu(menu), [menu]);
  const [value, setValue] = useState(page);
  const [view, setView] = useState<ShellView>(firstView);
  const [read, setRead] = useState<ReadonlySet<string>>(new Set());
  const [choices, setChoices] = useState<Record<string, boolean>>({});
  const items = markRead(notifications ?? demoNotifications(t), read);
  const types = withChoices(demoNotificationTypes(t), choices);
  const onRead = (ids: string[]) => setRead((all) => new Set([...all, ...ids]));
  const label = findMenuItem(groups, value)?.item.label ?? '';
  const go = (next: ShellView) => (e: { event: { preventDefault(): void } }) => {
    e.event.preventDefault();
    setView(next);
  };
  return (
    <AppShell.Root
      menu={menu}
      value={value}
      onValueChange={({ value: next, event }) => {
        event.preventDefault();
        setValue(next);
        setView('list');
      }}
      account={{ ...demoAccount, onOpen: go('account'), onNotificationsOpen: go('notifications') }}
      defaultSidebarCollapsed={collapsed}
      sidebarStorageKey={null}
    >
      <AppShell.TopBar
        brand={
          <AppShell.Brand icon={<DemoIcon />} href="#home">
            San Tower
          </AppShell.Brand>
        }
        search={<AppShell.Search onSubmit={({ value: q }) => notify(t('story.shell.searchToast', { q }), 'info')} />}
        notifications={
          <NotificationBell
            items={items}
            seeAllHref="#notifications"
            onSeeAll={go('notifications')}
            onMarkRead={({ ids }) => onRead(ids)}
            onOpen={({ event }) => event.preventDefault()}
          />
        }
      />
      <AppShell.Sidebar>
        <Stack fontSize="xs" color="ink.muted" px="3">
          v0.3.0
        </Stack>
      </AppShell.Sidebar>
      <AppShell.Main>
        {view === 'notifications' ? (
          <AppShell.Page width="detail" back={{ onClick: () => setView('list') }} title={false}>
            <NotificationsPage
              items={items}
              now={demoNow}
              onMarkRead={({ ids }) => onRead(ids)}
              onOpen={({ event }) => event.preventDefault()}
            />
          </AppShell.Page>
        ) : view === 'account' ? (
          <AppShell.Page width="detail" account>
            <AccountPage
              account={demoAccount}
              notificationTypes={types}
              onNotificationTypeChange={({ value: v, enabled }) => setChoices((all) => ({ ...all, [v]: enabled }))}
              links={demoAccountLinks(t)}
              onSignOut={() => notify(t('story.shell.signedOut'))}
            />
          </AppShell.Page>
        ) : view === 'form' ? (
          <AppShell.Page
            width="form"
            back="#settings/connections"
            bottomBar={false}
            title={t('story.shell.newConnection')}
          >
            <PageHeader.Root>
              <PageHeader.Title>{t('story.shell.newConnection')}</PageHeader.Title>
              <PageHeader.Description>{t('story.shell.newConnectionHint')}</PageHeader.Description>
            </PageHeader.Root>
            <Button alignSelf="start">{t('story.common.save')}</Button>
          </AppShell.Page>
        ) : view === 'child' ? (
          <AppShell.Page width="detail" back="#runs">
            <PageHeader.Root>
              <PageHeader.Back href="#runs" hideBelow="md">
                {t('story.runs.allRuns')}
              </PageHeader.Back>
              <PageHeader.Title>{t('story.shell.postToThreads')}</PageHeader.Title>
              <PageHeader.Actions>
                <AppShell.PageActions
                  main={{
                    value: 'rerun',
                    label: t('story.shell.runAgain'),
                    icon: <PlayIcon />,
                    onSelect: () => notify(t('story.shell.started')),
                  }}
                  others={[{ value: 'export', label: t('story.shell.exportCsv'), icon: <DownloadIcon /> }]}
                  more={[{ value: 'delete', label: t('story.shell.deleteRun'), icon: <Trash2Icon />, destructive: true }]}
                />
              </PageHeader.Actions>
            </PageHeader.Root>
            <SimpleGrid columns={2} gap="3">
              <Stat label={t('story.runs.colStatus')} value={t('status.running')} />
              <Stat label={t('story.shell.took')} value="—" />
            </SimpleGrid>
          </AppShell.Page>
        ) : (
          <AppShell.Page width="full" title={title}>
            <PageHeader.Root>
              <PageHeader.Title>{label}</PageHeader.Title>
              <PageHeader.Description>{t('story.shell.listHint')}</PageHeader.Description>
              <PageHeader.Actions>
                <AppShell.PageActions
                  main={{
                    value: 'add',
                    label: t('story.runs.newRun'),
                    icon: <icons.add />,
                    onSelect: () => setView('child'),
                  }}
                  others={[
                    {
                      value: 'run',
                      label: t('story.shell.runNow'),
                      icon: <PlayIcon />,
                      onSelect: () => notify(t('story.shell.started')),
                    },
                  ]}
                  more={[{ value: 'export', label: t('story.shell.exportCsv'), icon: <DownloadIcon /> }]}
                />
              </PageHeader.Actions>
            </PageHeader.Root>
            <RunsTable initialRows={runs} selectable />
          </AppShell.Page>
        )}
      </AppShell.Main>
      <AppShell.BottomBar />
    </AppShell.Root>
  );
}
