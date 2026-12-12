import type { MouseEvent, ReactNode } from 'react';
import type { Translations } from '../../i18n/context';
import type { KitKey } from '../../i18n/translate';
import type { Status } from '../../theme/colors';

// The data of the notification parts. The app owns the notifications: it
// passes the items and the unread count and gets callbacks; the kit fetches
// nothing.

export interface NotificationItem {
  id: string;
  // title is the notification's text ("Crawl Vidara failed").
  title: string;
  // detail is one more line ("Timeout after 60 s").
  detail?: string;
  // source names the page it comes from ("Runs").
  source?: string;
  // date is when it happened: it puts the item under Today, Yesterday or its
  // date on the Notifications page.
  date?: Date | string | number;
  // time is shown as given ("2 min"); without it the time of `date` shows.
  time?: string;
  // status picks the icon and its tint (default info).
  status?: Status;
  // icon replaces the status icon's glyph (a Lucide icon), keeping its tint.
  icon?: ReactNode;
  unread?: boolean;
  // href makes the item a link to its page.
  href?: string;
}

export interface NotificationMarkReadDetails {
  ids: string[];
}

export interface NotificationOpenDetails {
  item: NotificationItem;
  // event is the click; call event.preventDefault() to route on the client.
  event: MouseEvent<HTMLElement>;
}

export interface NotificationSeeAllDetails {
  event: MouseEvent<HTMLElement>;
}

export type NotificationFilter = 'all' | 'unread';

// The callbacks every notification part takes.
export interface NotificationCallbacks {
  // onMarkRead marks items read: one id when an item is opened.
  onMarkRead?(details: NotificationMarkReadDetails): void;
  // onMarkAllRead runs on "Mark all as read"; without it onMarkRead gets every
  // unread id.
  onMarkAllRead?(): void;
  // onOpen runs when an item is tapped, after onMarkRead.
  onOpen?(details: NotificationOpenDetails): void;
}

export const notificationsTexts = {
  label: 'notifications.label',
  labelUnread: 'notifications.labelUnread',
  title: 'notifications.title',
  markAll: 'notifications.markAll',
  markRead: 'notifications.markRead',
  seeAll: 'notifications.seeAll',
  all: 'notifications.all',
  unread: 'notifications.unread',
  filter: 'notifications.tabs',
  today: 'notifications.today',
  yesterday: 'notifications.yesterday',
  empty: 'notifications.empty',
  emptyHint: 'notifications.emptyHint',
  loading: 'loading.label',
  slow: 'loading.slow',
} as const satisfies Record<string, KitKey>;

export type NotificationsTextName = keyof typeof notificationsTexts;
export type NotificationsTranslations = Translations<NotificationsTextName>;
