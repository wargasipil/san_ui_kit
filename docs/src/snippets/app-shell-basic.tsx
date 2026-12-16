import { Button, Field, Input, SimpleGrid, Stack } from '@chakra-ui/react';
import {
  AccountPage,
  AppShell,
  type Column,
  DataTable,
  type I18n,
  icons,
  type MenuTree,
  NotificationBell,
  type NotificationItem,
  NotificationsPage,
  notify,
  PageHeader,
  Stat,
  type Status,
  StatusBadge,
  textMatch,
  useT,
} from '@wargasipil/san-ui-kit';
import { ActivityIcon, KeyRoundIcon, SendIcon } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { DemoKey } from '../demoMessages';

// A small app on the standard layout: one menu tree for the sidebar (desktop)
// and the menu drawer (phones), a top bar with search, the bell and the
// account, and six kinds of page: a dashboard, a list, a child page, a form,
// the Notifications page and the Account page. The app routes in state here,
// and every text is its own (t), so the whole app follows the language.
type T = I18n<DemoKey>['t'];
type Run = { id: string; name: string; status: Status; took: string };

// Apps bring their own icon; the kit ships none.
function AppIcon() {
  return (
    <svg viewBox="0 0 128 128" width="28" height="28" aria-hidden="true">
      <rect width="128" height="128" rx="28" fill="#27272a" />
      <path d="M36 70l20 20 36-48" fill="none" stroke="#fff" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// The menu: labels come from the app's own texts, so the drawer's search
// works in the chosen language.
const menuOf = (t: T): MenuTree => [
  { value: 'home', label: t('demo.app.home'), icon: <icons.home /> },
  {
    label: t('demo.app.automation'),
    items: [
      { value: 'workflows', label: t('demo.app.workflows'), icon: <icons.workflow /> },
      {
        value: 'runs',
        label: t('demo.runs'),
        icon: <ActivityIcon />,
        children: [
          { value: 'runs-all', label: t('demo.app.allRuns') },
          { value: 'runs-failed', label: t('status.failed') },
        ],
      },
    ],
  },
  {
    label: t('demo.app.setup'),
    items: [
      {
        value: 'settings',
        label: t('demo.app.settings'),
        icon: <icons.settings />,
        children: [
          { value: 'connections', label: t('demo.app.connections'), icon: <icons.connection /> },
          { value: 'bots', label: t('demo.app.bots'), icon: <SendIcon /> },
        ],
      },
    ],
  },
];

const runsOf = (t: T): Run[] => [
  { id: 'r1', name: `${t('demo.run.postThreads')} #1`, status: 'passed', took: '1m 12s' },
  { id: 'r2', name: `${t('demo.run.postThreads')} #2`, status: 'running', took: '—' },
  { id: 'r3', name: t('demo.run.crawlVidara'), status: 'failed', took: '8s' },
  { id: 'r4', name: t('demo.run.uploadVideo'), status: 'passed', took: '54s' },
  { id: 'r5', name: t('demo.run.postX'), status: 'passed', took: '41s' },
];

// card says how each column shows on a phone's card.
const columnsOf = (t: T): Column<Run, 'name' | 'status' | 'took'>[] => [
  { key: 'name', header: t('demo.table.name'), value: (r) => r.name, card: 'title' },
  {
    key: 'status',
    header: t('demo.table.status'),
    value: (r) => r.status,
    cell: (r) => <StatusBadge status={r.status} size="sm" />,
    card: 'badge',
  },
  { key: 'took', header: t('demo.table.took'), value: (r) => r.took, numeric: true },
];

// The notifications' texts follow the language; the state keeps which are unread.
const notesOf = (t: T): NotificationItem[] => {
  const runs = t('demo.runs');
  const min = (n: number) => t('demo.time.min', { n });
  return [
    { id: 'n1', title: t('demo.note.crawlFailed'), source: runs, time: min(2), date: new Date(), status: 'failed' },
    { id: 'n2', title: t('demo.note.threadsRunning'), time: min(5), date: new Date(), status: 'running' },
    { id: 'n3', title: t('demo.note.uploadDone'), source: runs, date: new Date(Date.now() - 864e5), status: 'passed' },
  ];
};

type View = 'page' | 'notifications' | 'account';

export default function AppShellBasic() {
  const { t } = useT<DemoKey>();
  const [page, setPage] = useState('runs-all');
  const [view, setView] = useState<View>('page');
  const [openId, setOpenId] = useState<string | null>(null);
  const [unread, setUnread] = useState(['n1', 'n2']);
  const { menu, runs, columns } = useMemo(() => ({ menu: menuOf(t), runs: runsOf(t), columns: columnsOf(t) }), [t]);
  const notes = notesOf(t).map((n) => ({ ...n, unread: unread.includes(n.id) }));
  const openRun = runs.find((r) => r.id === openId);
  const go = (value: string) => {
    setPage(value);
    setView('page');
    setOpenId(null);
  };
  const show = (next: View) => ({ event }: { event: { preventDefault(): void } }) => {
    event.preventDefault();
    setView(next);
  };
  const markRead = ({ ids }: { ids: string[] }) => setUnread((all) => all.filter((id) => !ids.includes(id)));
  const open = ({ event }: { event: { preventDefault(): void } }) => {
    event.preventDefault();
    go('runs-all');
  };
  const signOut = () => notify(t('demo.account.signedOut'));
  const started = () => notify(t('demo.app.started'));
  const user = { name: 'San', subtitle: 'Santoso Heri · admin' };

  return (
    <AppShell.Root
      menu={menu}
      value={page}
      onValueChange={({ value, event }) => {
        event.preventDefault();
        go(value);
      }}
      account={{ ...user, onOpen: show('account'), onNotificationsOpen: show('notifications'), onSignOut: signOut }}
    >
      <AppShell.TopBar
        brand={<AppShell.Brand icon={<AppIcon />}>San Tower</AppShell.Brand>}
        search={<AppShell.Search onSubmit={({ value }) => notify(t('demo.app.searched', { q: value }), 'info')} />}
        notifications={
          <NotificationBell items={notes} onMarkRead={markRead} onOpen={open} onSeeAll={show('notifications')} />
        }
      />
      <AppShell.Sidebar />

      <AppShell.Main>
        {view === 'notifications' ? (
          // A child page: a back arrow in the phone's top bar.
          <AppShell.Page width="detail" back={{ onClick: () => setView('page') }}>
            <NotificationsPage items={notes} onMarkRead={markRead} onOpen={open} />
          </AppShell.Page>
        ) : view === 'account' ? (
          <AppShell.Page width="detail" account>
            <AccountPage
              account={user}
              links={[
                { value: 'password', label: t('demo.account.changePassword'), icon: <KeyRoundIcon /> },
                { value: 'about', label: t('demo.account.about'), icon: <icons.info />, detail: 'v0.3.0' },
              ]}
              onSignOut={signOut}
            />
          </AppShell.Page>
        ) : openRun ? (
          <AppShell.Page width="detail" back={{ onClick: () => setOpenId(null) }}>
            <PageHeader.Root>
              <PageHeader.Title>{openRun.name}</PageHeader.Title>
              <PageHeader.Actions>
                <AppShell.PageActions
                  main={{ value: 'rerun', label: t('demo.app.runAgain'), icon: <icons.run />, onSelect: started }}
                  more={[{ value: 'delete', label: t('demo.app.deleteRun'), icon: <icons.delete />, destructive: true }]}
                />
              </PageHeader.Actions>
            </PageHeader.Root>
            <SimpleGrid columns={2} gap="3">
              <Stat label={t('demo.table.status')} value={t(`status.${openRun.status}`)} />
              <Stat label={t('demo.table.took')} value={openRun.took} />
            </SimpleGrid>
          </AppShell.Page>
        ) : page === 'connections' ? (
          // A form with its own Save/Cancel bar: no bottom bar, 720 px wide.
          <AppShell.Page width="form" bottomBar={false}>
            <PageHeader.Root>
              <PageHeader.Title>{t('demo.app.connections')}</PageHeader.Title>
              <PageHeader.Description>{t('demo.app.connectionsText')}</PageHeader.Description>
            </PageHeader.Root>
            <Stack gap="4">
              <Field.Root>
                <Field.Label>{t('demo.app.telegramChat')}</Field.Label>
                <Input defaultValue="@my_team" />
              </Field.Root>
              <Stack direction="row" justify="flex-end">
                <Button variant="outline" onClick={() => go('home')}>{t('confirm.cancel')}</Button>
                <Button colorPalette="brand" onClick={() => notify(t('demo.saved'), 'success')}>{t('demo.save')}</Button>
              </Stack>
            </Stack>
          </AppShell.Page>
        ) : page.startsWith('runs') ? (
          // A list: the full width; on phones the table turns into cards.
          <AppShell.Page>
            <PageHeader.Root>
              <PageHeader.Title>{t('demo.runs')}</PageHeader.Title>
              <PageHeader.Description>{t('demo.app.runsText')}</PageHeader.Description>
              <PageHeader.Actions>
                <AppShell.PageActions
                  main={{ value: 'run', label: t('demo.runNow'), icon: <icons.run />, onSelect: started }}
                  more={[{ value: 'export', label: t('demo.app.exportCsv'), icon: <icons.download /> }]}
                />
              </PageHeader.Actions>
            </PageHeader.Root>
            <DataTable.Root
              rows={page === 'runs-failed' ? runs.filter((r) => r.status === 'failed') : runs}
              columns={columns}
              rowKey={(r) => r.id}
              search={textMatch((r) => [r.name, r.status])}
              onRowClick={(r) => setOpenId(r.id)}
              label={t('demo.runs')}
            />
          </AppShell.Page>
        ) : (
          <AppShell.Page>
            <PageHeader.Root>
              <PageHeader.Title>{t('demo.app.greeting')}</PageHeader.Title>
            </PageHeader.Root>
            <SimpleGrid columns={{ base: 2, lg: 4 }} gap="3">
              <Stat label={t('demo.stat.runsToday')} value="42" />
              <Stat label={t('status.failed')} value="2" />
              <Stat label={t('status.running')} value="1" />
              <Stat label={t('demo.app.topics')} value="7" />
            </SimpleGrid>
          </AppShell.Page>
        )}
      </AppShell.Main>

      <AppShell.BottomBar />
    </AppShell.Root>
  );
}
