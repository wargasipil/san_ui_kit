import { chakra } from '@chakra-ui/react';
import type { ReactNode } from 'react';
import type { Texts } from '../../../i18n/context';
import { dateHeading, type DayGroup } from '../logic';
import { useNotificationStyles } from '../styles';
import type { NotificationCallbacks, NotificationsTextName, NotificationsTranslations } from '../types';
import { NotificationRow } from './Row';

interface DaySectionProps extends Pick<NotificationCallbacks, 'onMarkRead' | 'onOpen'> {
  group: DayGroup;
  now: Date;
  texts: Texts<NotificationsTextName>;
  translations?: NotificationsTranslations;
}

// groupHeading names a day group: Today, Yesterday or the date.
function groupHeading(group: DayGroup, now: Date, texts: Texts<NotificationsTextName>): ReactNode {
  if (group.kind === 'today') return texts.text('today');
  if (group.kind === 'yesterday') return texts.text('yesterday');
  if (group.kind === 'date' && group.date) return dateHeading(group.date, texts.lang, now);
  return null;
}

// DaySection is one day of the Notifications page: its heading and its items
// as cards.
export function DaySection({ group, now, texts, translations, onMarkRead, onOpen }: DaySectionProps) {
  const styles = useNotificationStyles();
  const heading = groupHeading(group, now, texts);
  return (
    <chakra.section css={styles.group} data-testid={`day-${group.key}`}>
      {heading && <chakra.h2 css={styles.groupLabel}>{heading}</chakra.h2>}
      <chakra.ul css={styles.groupList}>
        {group.items.map((item) => (
          <li key={item.id}>
            <NotificationRow item={item} layout="card" onMarkRead={onMarkRead} onOpen={onOpen} translations={translations} />
          </li>
        ))}
      </chakra.ul>
    </chakra.section>
  );
}
