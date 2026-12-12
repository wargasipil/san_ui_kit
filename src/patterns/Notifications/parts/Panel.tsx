import { Button, chakra, type HTMLChakraProps } from '@chakra-ui/react';
import type { MouseEvent, ReactNode, Ref } from 'react';
import { icons } from '../../../icons';
import { useTexts } from '../../../i18n/context';
import { useLoadingState } from '../../../loading';
import { unreadIds } from '../logic';
import { useNotificationStyles } from '../styles';
import {
  type NotificationCallbacks,
  type NotificationItem,
  type NotificationSeeAllDetails,
  notificationsTexts,
  type NotificationsTranslations,
} from '../types';
import { NotificationRow } from './Row';
import { NotificationSkeleton } from './Skeleton';

export interface NotificationPanelProps extends NotificationCallbacks, Omit<HTMLChakraProps<'div'>, 'title'> {
  items: readonly NotificationItem[];
  // limit is how many of the newest items show (default 5).
  limit?: number;
  // seeAllHref / onSeeAll: "See all notifications" opens the Notifications page.
  seeAllHref?: string;
  onSeeAll?(details: NotificationSeeAllDetails): void;
  // title is the panel's heading element (the bell passes Popover.Title).
  title?: ReactNode;
  // loading shows skeleton rows in place of the items (after 300 ms).
  loading?: boolean;
  // onDone runs after an item or "See all" was chosen (the bell closes).
  onDone?(): void;
  translations?: NotificationsTranslations;
  ref?: Ref<HTMLDivElement>;
}

// NotificationPanel is the desktop list behind the bell: a title with "Mark
// all as read", the newest few items, and "See all notifications".
export function NotificationPanel({
  items,
  limit = 5,
  seeAllHref,
  onSeeAll,
  onMarkRead,
  onMarkAllRead,
  onOpen,
  title,
  onDone,
  loading,
  translations,
  css,
  ...rest
}: NotificationPanelProps) {
  const styles = useNotificationStyles();
  const texts = useTexts(notificationsTexts, translations);
  const unread = unreadIds(items);
  const load = useLoadingState(loading);
  const blank = !!loading && (load.timedOut || items.length === 0);
  const markAll = () => (onMarkAllRead ? onMarkAllRead() : onMarkRead?.({ ids: unread }));
  const seeAll = (event: MouseEvent<HTMLElement>) => {
    onSeeAll?.({ event });
    onDone?.();
  };
  return (
    <chakra.div css={[styles.panel, css]} data-testid="notification-panel" {...rest}>
      <chakra.div css={styles.panelHeader}>
        {title ?? <chakra.h2 css={styles.panelTitle}>{texts.text('title')}</chakra.h2>}
        {unread.length > 0 && !load.show && (
          <Button variant="plain" size="xs" css={styles.markAll} onClick={markAll} data-testid="mark-all-read">
            <icons.markAllRead aria-hidden />
            {texts.text('markAll')}
          </Button>
        )}
      </chakra.div>
      {load.show ? (
        <NotificationSkeleton count={Math.min(limit, 3)} slow={load.slow} text={texts.text} />
      ) : blank ? null : items.length === 0 ? (
        <chakra.div css={styles.panelEmpty} data-testid="notifications-empty">
          <icons.notificationOff aria-hidden />
          {texts.text('empty')}
        </chakra.div>
      ) : (
        <chakra.ul css={styles.panelList}>
          {items.slice(0, limit).map((item) => (
            <li key={item.id}>
              <NotificationRow
                item={item}
                onMarkRead={onMarkRead}
                onOpen={onOpen}
                onDone={onDone}
                translations={translations}
              />
            </li>
          ))}
        </chakra.ul>
      )}
      {(seeAllHref || onSeeAll) && (
        <chakra.div css={styles.panelFooter}>
          <Button asChild={!!seeAllHref} variant="ghost" size="sm" css={styles.seeAll} onClick={seeAll} data-testid="see-all">
            {seeAllHref ? <a href={seeAllHref}>{texts.text('seeAll')}</a> : texts.text('seeAll')}
          </Button>
        </chakra.div>
      )}
    </chakra.div>
  );
}
