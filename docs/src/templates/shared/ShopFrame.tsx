import { chakra } from '@chakra-ui/react';
import { AppShell, NotificationBell, notify, useT } from '@wargasipil/san-ui-kit';
import { PillIcon } from 'lucide-react';
import { type ReactNode, useMemo, useState } from 'react';
import type { AppKey } from './messages';
import { shopMenuOf, shopNotesOf } from './shopMenu';

// The made-up shop of the pharmacy examples.
export const shopName = 'Apotek Sehat';

export interface ShopFrameProps {
  // page is the menu value of the page on show.
  page: string;
  // pages are the menu values this example can show itself; onNavigate
  // switches to one of them. Any other page shows a toast; an app calls its
  // router here.
  pages?: readonly string[];
  onNavigate?(page: string): void;
  children: ReactNode;
}

// ShopFrame is the pharmacy app around its pages: the AppShell with the
// shop's menu, the top bar (the app icon with the notification bell next to
// it, on phones a back arrow on child pages) and the phone's bottom bar. An
// app writes it once.
export function ShopFrame({ page, pages = [], onNavigate, children }: ShopFrameProps) {
  const { t } = useT<AppKey>();
  const menu = useMemo(() => shopMenuOf(t), [t]);
  const [unread, setUnread] = useState(['s1', 's2']);
  const notes = shopNotesOf(t).map((n) => ({ ...n, unread: unread.includes(n.id) }));

  return (
    <AppShell.Root
      menu={menu}
      value={page}
      onValueChange={({ value, item, event }) => {
        event.preventDefault();
        if (value === page) return;
        if (pages.includes(value)) onNavigate?.(value);
        else notify(t('shop.notBuilt'), 'info', t('shop.notBuiltHint', { page: String(item.label) }));
      }}
      account={{ name: 'Rina', subtitle: shopName, onSignOut: () => notify(t('shop.signedOut'), 'success') }}
      sidebarStorageKey={null}
    >
      <AppShell.TopBar
        brand={
          <AppShell.Brand
            icon={
              <chakra.span
                display="flex"
                alignItems="center"
                justifyContent="center"
                boxSize="7"
                rounded="md"
                bg="gray.800"
                color="white"
              >
                <PillIcon size={16} />
              </chakra.span>
            }
          >
            {shopName}
          </AppShell.Brand>
        }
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
