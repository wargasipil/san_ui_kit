import { Button, chakra, type HTMLChakraProps, Tabs, useControllableState } from '@chakra-ui/react';
import { type ReactNode, type Ref, useMemo } from 'react';
import { icons } from '../../../icons';
import { CountBadge } from '../../../components/CountBadge';
import { EmptyState } from '../../../components/EmptyState';
import { useTexts } from '../../../i18n/context';
import { useLoadingState } from '../../../loading';
import { filterItems, groupByDay, unreadIds } from '../logic';
import { useNotificationStyles } from '../styles';
import {
  type NotificationCallbacks,
  type NotificationFilter,
  type NotificationItem,
  notificationsTexts,
  type NotificationsTranslations,
} from '../types';
import { DaySection } from './DaySection';
import { NotificationSkeleton } from './Skeleton';

export interface NotificationsPageProps extends NotificationCallbacks, Omit<HTMLChakraProps<'div'>, 'title'> {
  items: readonly NotificationItem[];
  // filter / defaultFilter / onFilterChange: the All / Unread tabs.
  filter?: NotificationFilter;
  defaultFilter?: NotificationFilter;
  onFilterChange?(details: { filter: NotificationFilter }): void;
  // now is "today" for the day groups (default: the current time).
  now?: Date;
  // title replaces the page's heading text.
  title?: ReactNode;
  // loading shows skeleton cards in place of the items (after 300 ms); the
  // title and the tabs show at once.
  loading?: boolean;
  translations?: NotificationsTranslations;
  ref?: Ref<HTMLDivElement>;
}

// NotificationsPage is the content of the Notifications page (the bell opens
// it on phones, "See all notifications" on desktop): its title with "Mark as
// read", the All / Unread (n) tabs and the items grouped by day (Today,
// Yesterday, then dates), or "All caught up". Put it in a child page
// (AppShell.Page with `back`) so phones show the back arrow.
export function NotificationsPage({
  items,
  filter: filterProp,
  defaultFilter = 'all',
  onFilterChange,
  now: nowProp,
  title,
  loading,
  onMarkRead,
  onMarkAllRead,
  onOpen,
  translations,
  ...rest
}: NotificationsPageProps) {
  const styles = useNotificationStyles();
  const texts = useTexts(notificationsTexts, translations);
  const [filter, setFilter] = useControllableState<NotificationFilter>({
    value: filterProp,
    defaultValue: defaultFilter,
    onChange: (f) => onFilterChange?.({ filter: f }),
  });
  const now = useMemo(() => nowProp ?? new Date(), [nowProp]);
  const unread = unreadIds(items);
  const load = useLoadingState(loading);
  const blank = !!loading && (load.timedOut || items.length === 0);
  const shown = filterItems(items, filter);
  const groups = useMemo(() => groupByDay(shown, now), [shown, now]);
  const markAll = () => (onMarkAllRead ? onMarkAllRead() : onMarkRead?.({ ids: unread }));

  return (
    <chakra.div data-testid="notifications-page" {...rest}>
      <chakra.div css={styles.pageHeader}>
        <chakra.h1 css={styles.pageTitle}>{title ?? texts.text('title')}</chakra.h1>
        {unread.length > 0 && !load.show && (
          <Button variant="ghost" size="sm" css={styles.markAll} onClick={markAll} data-testid="mark-all-read">
            <icons.markAllRead aria-hidden />
            {texts.text('markRead')}
          </Button>
        )}
      </chakra.div>
      <Tabs.Root value={filter} onValueChange={(e) => setFilter(e.value as NotificationFilter)} variant="plain">
        <Tabs.List css={styles.filter} aria-label={texts.text('filter')}>
          <Tabs.Trigger value="all" css={styles.chip} data-testid="filter-all">
            {texts.text('all')}
          </Tabs.Trigger>
          <Tabs.Trigger
            value="unread"
            css={styles.chip}
            aria-label={unread.length > 0 ? `${texts.text('unread')} (${unread.length})` : undefined}
            data-testid="filter-unread"
          >
            {texts.text('unread')}
            <CountBadge count={unread.length} />
          </Tabs.Trigger>
        </Tabs.List>
        <Tabs.Content value={filter} p="0">
          {load.show ? (
            <NotificationSkeleton count={5} slow={load.slow} layout="card" text={texts.text} />
          ) : blank ? null : groups.length === 0 ? (
            <EmptyState.Root size="md" data-testid="notifications-empty">
              <EmptyState.Indicator>
                <icons.notificationOff />
              </EmptyState.Indicator>
              <EmptyState.Title>{texts.text('empty')}</EmptyState.Title>
              <EmptyState.Description>{texts.text('emptyHint')}</EmptyState.Description>
            </EmptyState.Root>
          ) : (
            groups.map((g) => (
              <DaySection
                key={g.key}
                group={g}
                now={now}
                texts={texts}
                translations={translations}
                onMarkRead={onMarkRead}
                onOpen={onOpen}
              />
            ))
          )}
        </Tabs.Content>
      </Tabs.Root>
    </chakra.div>
  );
}
