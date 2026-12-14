import { chakra } from '@chakra-ui/react';
import { AppShell, DetailPage, useT } from '@wargasipil/san-ui-kit';
import { type MouseEvent, useMemo } from 'react';
import type { Session, User } from '../data';
import { type HeaderHandlers, headerActions, tabsOf } from '../detail';
import type { UserKey } from '../messages';
import type { UserStore } from '../useUsers';
import { initialsOf } from '../words';
import { AccessPanel } from './AccessPanel';
import { ActivityPanel } from './ActivityPanel';
import { SessionsPanel } from './SessionsPanel';
import { SummaryPanel } from './SummaryPanel';
import { UserStatusBadge } from './UserStatusBadge';

export interface DetailViewProps {
  u: User;
  store: UserStore;
  tab: string;
  onTabChange(tab: string): void;
  handlers: HeaderHandlers;
  onSignOut(s: Session): void;
  onSignOutAll(): void;
  onBack(): void;
}

// DetailView is one user's page (guidelines section 5, "Detail pages"): the
// header (initials, name with Active / Inactive, "role · branch · email";
// Reset password, Edit, "..."), and the tabs: Summary, Access with the role's
// rights and the password & sessions, History with the activity.
export function DetailView({ u, store, tab, onTabChange, handlers, onSignOut, onSignOutAll, onBack }: DetailViewProps) {
  const { t } = useT<UserKey>();
  const sessions = useMemo(
    () => store.sessions.filter((s) => s.user === u.id).sort((a, b) => (a.seen > b.seen ? -1 : 1)),
    [store.sessions, u.id],
  );
  const activity = useMemo(() => store.activity.filter((a) => a.user === u.id), [store.activity, u.id]);
  const tabs = useMemo(
    () => tabsOf(t, { sessions: sessions.length, activity: activity.length }),
    [t, sessions.length, activity.length],
  );
  const back = {
    label: t('user.back'),
    onClick: (e: MouseEvent) => {
      e.preventDefault();
      onBack();
    },
  };

  return (
    <AppShell.Page width="detail" back={{ onClick: onBack }}>
      <DetailPage.Root tabs={tabs} value={tab} onValueChange={({ value }) => onTabChange(value)}>
        <DetailPage.Header
          back={back}
          media={
            <chakra.span fontWeight="bold" textStyle="lg">
              {initialsOf(u.name)}
            </chakra.span>
          }
          title={u.name}
          status={<UserStatusBadge status={u.status} />}
          subtitle={[t(`user.role.${u.role}`), t(`user.branch.${u.branch}`), u.email].join(' · ')}
          actions={headerActions(t, u, handlers)}
        />
        <DetailPage.Tabs>
          <SummaryPanel u={u} store={store} sessions={sessions} />
          <AccessPanel u={u} />
          <SessionsPanel
            u={u}
            store={store}
            sessions={sessions}
            onSignOut={onSignOut}
            onSignOutAll={onSignOutAll}
          />
          <ActivityPanel u={u} rows={activity} />
        </DetailPage.Tabs>
      </DetailPage.Root>
    </AppShell.Page>
  );
}
