import { chakra } from '@chakra-ui/react';
import type { MouseEvent } from 'react';
import { useTexts } from '../../../i18n/context';
import { metaText } from '../logic';
import { useNotificationStyles } from '../styles';
import {
  type NotificationCallbacks,
  type NotificationItem as Item,
  notificationsTexts,
  type NotificationsTranslations,
} from '../types';
import { StatusIcon } from './StatusIcon';

export interface NotificationRowProps extends Pick<NotificationCallbacks, 'onMarkRead' | 'onOpen'> {
  item: Item;
  // layout: 'row' in the panel, 'card' on the page.
  layout?: 'row' | 'card';
  // onDone runs after a tap (the panel closes itself).
  onDone?(): void;
  translations?: NotificationsTranslations;
}

// NotificationRow is one notification: its status icon, title and one meta
// line (detail · source · time); unread ones are tinted with a brand dot. A tap
// marks it read and opens it.
export function NotificationRow({ item, layout = 'row', onMarkRead, onOpen, onDone, translations }: NotificationRowProps) {
  const styles = useNotificationStyles();
  const texts = useTexts(notificationsTexts, translations);
  const meta = metaText(item);
  const props = {
    css: styles.item,
    'data-layout': layout,
    'data-unread': item.unread ? '' : undefined,
    'data-testid': 'notification',
    onClick: (event: MouseEvent<HTMLElement>) => {
      if (item.unread) onMarkRead?.({ ids: [item.id] });
      onOpen?.({ item, event });
      onDone?.();
    },
  };
  const content = (
    <>
      <StatusIcon status={item.status} icon={item.icon} />
      <chakra.span css={styles.text}>
        <chakra.span css={styles.title}>
          {item.unread && <chakra.span srOnly>{`${texts.text('unread')}: `}</chakra.span>}
          {item.title}
        </chakra.span>
        {meta && <chakra.span css={styles.meta}>{meta}</chakra.span>}
      </chakra.span>
      {item.unread && <chakra.span css={styles.dot} aria-hidden data-testid="unread-dot" />}
    </>
  );
  return item.href ? (
    <chakra.a href={item.href} {...props}>
      {content}
    </chakra.a>
  ) : (
    <chakra.button type="button" {...props}>
      {content}
    </chakra.button>
  );
}
