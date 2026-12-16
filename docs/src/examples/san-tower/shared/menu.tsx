import { type I18n, icons, type MenuTree, type NotificationItem } from '@wargasipil/san-ui-kit';
import { ListChecksIcon, PackageIcon } from 'lucide-react';
import type { AppKey } from './messages';

type T = I18n<AppKey>['t'];

// The app's one menu tree: the desktop sidebar and the phone's menu drawer
// both show it (guidelines section 5). Labels come from the app's texts, so
// the drawer's search works in the chosen language.
export const menuOf = (t: T): MenuTree => [
  { value: 'home', label: t('app.home'), icon: <icons.home /> },
  {
    label: t('app.automation'),
    items: [
      { value: 'workflows', label: t('app.workflows'), icon: <icons.workflow /> },
      { value: 'runs', label: t('app.runs'), icon: <icons.run /> },
      { value: 'scenarios', label: t('app.scenarios'), icon: <ListChecksIcon /> },
    ],
  },
  {
    label: t('app.browsers'),
    items: [{ value: 'remotes', label: t('app.remotes'), icon: <icons.browser /> }],
  },
  {
    label: t('app.shop'),
    items: [
      { value: 'products', label: t('app.products'), icon: <PackageIcon /> },
      { value: 'settings', label: t('app.settings'), icon: <icons.settings /> },
    ],
  },
];

// A few notifications for the bell. An app reads them from its server and
// keeps which ones are unread.
export const notesOf = (t: T): NotificationItem[] => [
  {
    id: 'n1',
    title: t('app.note.runFailed'),
    detail: t('app.note.runFailedDetail'),
    source: t('app.runs'),
    time: t('app.min', { n: 2 }),
    date: new Date(),
    status: 'failed',
  },
  {
    id: 'n2',
    title: t('app.note.remoteLost'),
    source: t('app.remotes'),
    time: t('app.min', { n: 9 }),
    status: 'warning',
  },
  { id: 'n3', title: t('app.note.posted'), source: t('app.runs'), date: new Date(Date.now() - 864e5), status: 'passed' },
];
