import { NotificationBell } from './parts/Bell';
import { NotificationPanel } from './parts/Panel';
import { NotificationsPage } from './parts/Page';
import { NotificationRow } from './parts/Row';

// The notification parts. The app owns the notifications and feeds every
// part the same way: `items` (newest first), an optional `unreadCount`, and
// the callbacks onMarkRead({ ids }), onMarkAllRead() and onOpen({ item, event });
// the kit fetches nothing.
//
//   <AppShell.TopBar notifications={
//     <NotificationBell items={items} seeAllHref="#/notifications" onMarkRead={...} onOpen={...} />
//   } />
//
//   <AppShell.Page width="detail" back>                     the Notifications page
//     <NotificationsPage items={items} onMarkRead={...} onMarkAllRead={...} onOpen={...} />
//   </AppShell.Page>
//
// - NotificationBell: the bell with its number badge. Desktop: opens the
//   panel; phones: opens the Notifications page (seeAllHref / onSeeAll).
// - NotificationPanel: the desktop list (newest few, "Mark all as read",
//   "See all notifications").
// - NotificationsPage: title with "Mark as read", tabs All / Unread (n), items
//   grouped by day, "All caught up" when empty.
// - NotificationRow: one item (status icon in a tinted circle, title, detail ·
//   source · time; unread tinted with a brand dot).
//
// Their looks are the `sanNotifications` slot recipe.

export { NotificationBell, NotificationPanel, NotificationRow, NotificationsPage };

export const Notifications = {
  Bell: NotificationBell,
  Panel: NotificationPanel,
  Page: NotificationsPage,
  Row: NotificationRow,
};
