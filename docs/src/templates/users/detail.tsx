import { type DetailActions, type DetailTabTree, type I18n, icons } from '@wargasipil/san-ui-kit';
import { ActivityIcon, KeyRoundIcon, LayoutGridIcon, ShieldIcon, UserCheckIcon, UserXIcon } from 'lucide-react';
import { canActivate, canDeactivate } from './access';
import type { User } from './data';
import type { UserKey } from './messages';

// A user's tabs and header actions (guidelines section 5, "Detail pages",
// rules 1, 2 and 3).

type T = I18n<UserKey>['t'];

export interface TabCounts {
  sessions: number;
  activity: number;
}

// tabsOf: the summary, the Access group (role & access, password &
// sessions), then the History group with the activity.
export function tabsOf(t: T, c: TabCounts): DetailTabTree {
  return [
    { value: 'summary', label: t('user.tab.summary'), icon: <LayoutGridIcon /> },
    {
      label: t('user.tab.access'),
      tabs: [
        { value: 'access', label: t('user.tab.role'), icon: <ShieldIcon /> },
        { value: 'sessions', label: t('user.tab.password'), icon: <KeyRoundIcon />, count: c.sessions },
      ],
    },
    {
      label: t('user.tab.history'),
      tabs: [{ value: 'activity', label: t('user.tab.activity'), icon: <ActivityIcon />, count: c.activity }],
    },
  ];
}

export interface HeaderHandlers {
  reset(): void;
  edit(): void;
  deactivate(): void;
  activate(): void;
}

// headerActions: Edit is the solid main action and Reset password the
// outline one (an active account only); "..." holds Deactivate (red, it asks
// first; never on the owner) or, on an inactive account, Activate.
export function headerActions(t: T, u: User, h: HeaderHandlers): DetailActions {
  const more = [
    ...(canDeactivate(u)
      ? [{ value: 'deactivate', label: t('user.row.deactivate'), icon: <UserXIcon />, destructive: true, onSelect: h.deactivate }]
      : []),
    ...(canActivate(u) ? [{ value: 'activate', label: t('user.row.activate'), icon: <UserCheckIcon />, onSelect: h.activate }] : []),
  ];
  return {
    main: { value: 'edit', label: t('user.edit'), icon: <icons.edit />, onSelect: h.edit },
    others: u.status === 'active' ? [{ value: 'reset', label: t('user.row.reset'), icon: <KeyRoundIcon />, onSelect: h.reset }] : [],
    more,
  };
}
