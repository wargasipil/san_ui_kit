import { AppShell, NotificationBell, notify, useT } from '@wargasipil/san-ui-kit';
import { type ReactNode, useMemo, useState } from 'react';
import { AppIcon } from './AppIcon';
import { menuOf, notesOf } from './menu';
import type { AppKey } from './messages';

export interface AppFrameProps {
  // page is the menu value of the page on show.
  page: string;
  // onNavigate runs before the app leaves the page (a guard may refuse by
  // returning false). In this example only one page exists, so leaving it
  // shows a toast; an app calls its router here.
  onNavigate?(page: string): boolean | Promise<boolean>;
  children: ReactNode;
}

// AppFrame is the app around every page: the AppShell with the menu, the top
// bar (app icon, search, bell, switches, account) and the phone bottom bar.
// An app writes it once; each page then only fills AppShell.Main.
export function AppFrame({ page, onNavigate, children }: AppFrameProps) {
  const { t } = useT<AppKey>();
  const menu = useMemo(() => menuOf(t), [t]);
  const [unread, setUnread] = useState(['n1', 'n2']);
  const notes = notesOf(t).map((n) => ({ ...n, unread: unread.includes(n.id) }));

  const go = async (value: string, label: string) => {
    if (value === page) return;
    if (onNavigate && !(await onNavigate(value))) return;
    notify(t('app.notBuilt'), 'info', t('app.notBuiltHint', { page: label }));
  };

  return (
    <AppShell.Root
      menu={menu}
      value={page}
      onValueChange={({ value, item, event }) => {
        event.preventDefault();
        void go(value, String(item.label));
      }}
      account={{
        name: 'San',
        subtitle: 'Santoso Heri · admin',
        onOpen: ({ event }) => {
          event.preventDefault();
          void go('account', t('account.label'));
        },
        onSignOut: () => notify(t('app.signedOut'), 'success'),
      }}
      sidebarStorageKey={null}
    >
      <AppShell.TopBar
        brand={<AppShell.Brand icon={<AppIcon />}>San Tower</AppShell.Brand>}
        search={<AppShell.Search onSubmit={({ value }) => notify(t('app.searched', { q: value }), 'info')} />}
        notifications={
          <NotificationBell
            items={notes}
            onMarkRead={({ ids }) => setUnread((all) => all.filter((id) => !ids.includes(id)))}
          />
        }
      />
      <AppShell.Sidebar />
      <AppShell.Main>{children}</AppShell.Main>
      <AppShell.BottomBar />
    </AppShell.Root>
  );
}
