import { NotificationsPage, type NotificationItem, notify, useT } from '@wargasipil/san-ui-kit';
import { UnplugIcon } from 'lucide-react';
import { useState } from 'react';
import type { DemoKey } from '../demoMessages';

// The Notifications page: items grouped by day from their `date`. In an app it
// sits in a child page: <AppShell.Page width="detail" back>. The texts are the
// app's own, so the state here keeps only which ones are unread.
const now = new Date();
const minutesAgo = (m: number) => new Date(now.getTime() - m * 60_000);
const daysAgo = (d: number, h: number, m: number) =>
  new Date(now.getFullYear(), now.getMonth(), now.getDate() - d, h, m);

export default function NotificationsPageExample() {
  const { t } = useT<DemoKey>();
  const [unread, setUnread] = useState(['n1', 'n2', 'n3']);
  const runs = t('demo.runs');
  const all: NotificationItem[] = [
    {
      id: 'n1',
      title: t('demo.note.crawlFailed'),
      detail: t('demo.note.timeout'),
      source: runs,
      time: t('demo.time.min', { n: 2 }),
      date: minutesAgo(2),
      status: 'failed',
    },
    {
      id: 'n2',
      title: t('demo.note.threadsRunning'),
      source: runs,
      time: t('demo.time.min', { n: 5 }),
      date: minutesAgo(5),
      status: 'running',
    },
    {
      id: 'n3',
      title: t('demo.note.browserLost'),
      source: 'Browser Remote',
      time: t('demo.time.min', { n: 12 }),
      date: minutesAgo(12),
      status: 'warning',
      icon: <UnplugIcon />,
    },
    { id: 'n4', title: t('demo.note.uploadDone'), source: runs, date: daysAgo(1, 21, 4), status: 'passed' },
    { id: 'n5', title: t('demo.note.xScheduled'), source: runs, date: daysAgo(1, 19, 30), status: 'passed' },
    {
      id: 'n6',
      title: t('demo.note.newVersion', { version: '0.3.0' }),
      detail: t('demo.note.restart'),
      date: daysAgo(4, 8, 15),
      status: 'info',
    },
  ];
  return (
    <NotificationsPage
      items={all.map((item) => ({ ...item, unread: unread.includes(item.id) }))}
      onMarkRead={({ ids }) => setUnread((ws) => ws.filter((id) => !ids.includes(id)))}
      onMarkAllRead={() => setUnread([])}
      onOpen={({ item }) =>
        notify(t('demo.note.open', { page: item.source ?? t('demo.note.thePage') }), 'info', item.title)
      }
    />
  );
}
