import type {
  AccountLink,
  AccountNotificationType,
  AppShellAccount,
  MenuTree,
  NotificationItem,
} from '@wargasipil/san-ui-kit';
import {
  ActivityIcon,
  CableIcon,
  CircleCheckIcon,
  CircleXIcon,
  HomeIcon,
  InfoIcon,
  KeyRoundIcon,
  ListTreeIcon,
  MonitorSmartphoneIcon,
  SendIcon,
  SettingsIcon,
  SmartphoneIcon,
  UnplugIcon,
  WorkflowIcon,
} from 'lucide-react';
import type { StoryT } from './storyText';

// Shared data for the AppShell, Notifications and Account stories: a menu tree
// like a workflow tool's, a signed-in user, notifications and account rows.
// The data with texts are functions of t, so they follow the story's language.

// A stand-in app icon (apps bring their own; the kit ships none).
export function DemoIcon() {
  return (
    <svg viewBox="0 0 128 128" width="28" height="28" aria-hidden="true">
      <rect width="128" height="128" rx="28" fill="#27272a" />
      <path d="M36 70l20 20 36-48" fill="none" stroke="#fff" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// "Browser Remote" is a product name; it stays the same in every language.
const browserRemote = 'Browser Remote';

export function demoMenu(t: StoryT): MenuTree {
  return [
    { value: 'home', label: t('story.shell.home'), icon: <HomeIcon />, href: '#home' },
    {
      label: t('story.shell.automation'),
      items: [
        { value: 'workflows', label: t('story.shell.workflows'), icon: <WorkflowIcon />, href: '#workflows' },
        {
          value: 'runs',
          label: t('story.runs'),
          icon: <ActivityIcon />,
          children: [
            { value: 'runs-all', label: t('story.runs.allRuns'), href: '#runs' },
            { value: 'runs-failed', label: t('story.shell.failed'), href: '#runs/failed' },
            { value: 'runs-running', label: t('story.shell.running'), href: '#runs/running' },
          ],
        },
        { value: 'topics', label: t('story.shell.topics'), icon: <ListTreeIcon />, href: '#topics' },
      ],
    },
    {
      label: t('story.shell.setup'),
      items: [
        {
          value: 'remote',
          label: browserRemote,
          icon: <MonitorSmartphoneIcon />,
          children: [
            { value: 'remote-browsers', label: t('story.shell.connectedBrowsers'), href: '#remote' },
            { value: 'remote-tabs', label: t('story.shell.openTabs'), href: '#remote/tabs' },
          ],
        },
        {
          value: 'settings',
          label: t('story.shell.settings'),
          icon: <SettingsIcon />,
          children: [
            {
              value: 'connections',
              label: t('story.shell.connections'),
              icon: <CableIcon />,
              href: '#settings/connections',
            },
            { value: 'bots', label: t('story.shell.bots'), icon: <SendIcon />, href: '#settings/bots' },
            { value: 'about', label: t('story.shell.about'), icon: <InfoIcon />, href: '#settings/about' },
          ],
        },
      ],
    },
  ];
}

// A person's name and role: the same in every language.
export const demoAccount: AppShellAccount = {
  name: 'San',
  subtitle: 'Santoso Heri · admin',
  href: '#account',
  notificationsHref: '#notifications',
  onSignOut: () => {},
};

// The stories' "now": 13 December 2026, 10:30 (fixed, so day groups never move).
export const demoNow = new Date(2026, 11, 13, 10, 30);
const at = (d: number, h: number, m: number) => new Date(2026, 11, d, h, m);

export function demoNotifications(t: StoryT): NotificationItem[] {
  const min = (n: number) => t('story.common.minutes', { n });
  return [
    {
      id: 'n1',
      title: t('story.notify.crawlFailed'),
      detail: t('story.notify.timeout'),
      source: t('story.runs'),
      time: min(2),
      date: at(13, 10, 28),
      status: 'failed',
      unread: true,
    },
    {
      id: 'n2',
      title: t('story.notify.threadsRunning'),
      source: t('story.runs'),
      time: min(5),
      date: at(13, 10, 25),
      status: 'running',
      unread: true,
    },
    {
      id: 'n3',
      title: t('story.notify.browserGone'),
      source: browserRemote,
      time: min(12),
      date: at(13, 10, 18),
      status: 'warning',
      icon: <UnplugIcon />,
      unread: true,
    },
    { id: 'n4', title: t('story.notify.uploadDone'), source: t('story.runs'), date: at(12, 21, 4), status: 'passed' },
    { id: 'n5', title: t('story.notify.xScheduled'), source: t('story.runs'), date: at(12, 19, 30), status: 'passed' },
    {
      id: 'n6',
      title: t('story.notify.newVersion'),
      detail: t('story.notify.restart'),
      date: at(9, 8, 15),
      status: 'info',
    },
  ];
}

export function demoNotificationTypes(t: StoryT): AccountNotificationType[] {
  return [
    { value: 'run-failed', label: t('story.account.runFailed'), icon: <CircleXIcon />, enabled: true },
    { value: 'run-done', label: t('story.account.runDone'), icon: <CircleCheckIcon />, enabled: false },
    { value: 'browser', label: t('story.account.browserDisconnected'), icon: <UnplugIcon />, enabled: true },
  ];
}

export function demoAccountLinks(t: StoryT): AccountLink[] {
  return [
    { value: 'password', label: t('story.account.changePassword'), icon: <KeyRoundIcon />, href: '#password' },
    { value: 'devices', label: t('story.account.devices'), icon: <SmartphoneIcon />, detail: '2', href: '#devices' },
    { value: 'about', label: t('story.shell.about'), icon: <InfoIcon />, detail: 'v0.3.0', href: '#about' },
  ];
}

// The read flags and switch choices a story keeps in state; the texts come
// from the functions above on every render, so a language change shows at once.
export function markRead<T extends { id: string; unread?: boolean }>(items: T[], read: ReadonlySet<string>): T[] {
  return items.map((n) => (read.has(n.id) ? { ...n, unread: false } : n));
}

export function withChoices(
  types: AccountNotificationType[],
  choices: Readonly<Record<string, boolean>>,
): AccountNotificationType[] {
  return types.map((x) => (x.value in choices ? { ...x, enabled: choices[x.value] } : x));
}
