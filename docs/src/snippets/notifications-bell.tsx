import { HStack } from '@chakra-ui/react';
import { NotificationBell, type NotificationItem, notify, useT } from '@wargasipil/san-ui-kit';
import { useState } from 'react';
import type { DemoKey } from '../demoMessages';

// The app keeps the notifications; the bell shows them and reports reads and
// taps. On desktop it opens the panel; on phones (try the phone frame) it opens
// the Notifications page through onSeeAll / seeAllHref. The texts are the
// app's own, so the state here keeps only which ones are unread.
export default function NotificationsBell() {
  const { t } = useT<DemoKey>();
  const [unread, setUnread] = useState(['n1', 'n2', 'n3']);
  const all: NotificationItem[] = [
    {
      id: 'n1',
      title: t('demo.note.crawlFailed'),
      detail: t('demo.note.timeout'),
      source: t('demo.runs'),
      time: t('demo.time.min', { n: 2 }),
      status: 'failed',
    },
    {
      id: 'n2',
      title: t('demo.note.threadsRunning'),
      source: t('demo.runs'),
      time: t('demo.time.min', { n: 5 }),
      status: 'running',
    },
    {
      id: 'n3',
      title: t('demo.note.browserLost'),
      source: 'Browser Remote',
      time: t('demo.time.min', { n: 12 }),
      status: 'warning',
    },
    {
      id: 'n4',
      title: t('demo.note.uploadDone'),
      source: t('demo.runs'),
      time: t('demo.time.hour', { n: 1 }),
      status: 'passed',
    },
  ];
  const items = all.map((item) => ({ ...item, unread: unread.includes(item.id) }));
  return (
    <HStack justify="flex-end" minH="26rem" align="flex-start">
      <NotificationBell
        items={items}
        onMarkRead={({ ids }) => setUnread((ws) => ws.filter((id) => !ids.includes(id)))}
        onMarkAllRead={() => setUnread([])}
        onOpen={({ item }) => notify(t('demo.note.open', { page: item.source ?? '' }), 'info', item.title)}
        onSeeAll={() => notify(t('demo.account.openNotifications'), 'info')}
      />
    </HStack>
  );
}
