import { Button, HStack, Heading } from '@chakra-ui/react';
import { DataTable, DetailPage, daysBetween, EmptyState, FactList, formatShortDate, useT } from '@wargasipil/san-ui-kit';
import { LogOutIcon, MonitorOffIcon } from 'lucide-react';
import { useMemo } from 'react';
import type { Session, User } from '../data';
import type { UserKey } from '../messages';
import { type SessionColumn, sessionColumns } from '../sessionColumns';
import type { UserStore } from '../useUsers';

export interface SessionsPanelProps {
  u: User;
  store: UserStore;
  // sessions are the user's devices, the latest first.
  sessions: readonly Session[];
  onSignOut(s: Session): void;
  onSignOutAll(): void;
}

// SessionsPanel is the Password & sessions tab: when the password was last
// changed (Reset password sits in the page header), then the devices the
// person is signed in on, each with Sign out (it asks first), and Sign out
// all.
export function SessionsPanel({ u, store, sessions, onSignOut, onSignOutAll }: SessionsPanelProps) {
  const { t, n, lang } = useT<UserKey>();
  const columns = useMemo(() => sessionColumns({ t, lang, onSignOut }), [t, lang, onSignOut]);
  const others = sessions.filter((s) => !s.current);
  const changed = u.passwordChanged;
  const ago = changed ? daysBetween(changed, store.today) - 1 : 0;
  const password = !changed
    ? t('user.pw.never')
    : ago === 0
      ? t('user.pw.changedToday')
      : n('user.pw.changed', ago, { date: formatShortDate(changed, lang) });

  return (
    <DetailPage.Panel value="sessions">
      <FactList align="start" mb="6" items={[{ id: 'password', label: t('user.pw.title'), value: password }]} />
      <HStack justify="space-between" mb="3" gap="3" wrap="wrap">
        <Heading as="h3" textStyle="md" fontWeight="semibold">
          {t('user.ses.title')}
        </Heading>
        {others.length > 0 && (
          <Button size="sm" variant="outline" onClick={onSignOutAll} data-testid="sign-out-all">
            <LogOutIcon />
            {t('user.ses.signOutAll')}
          </Button>
        )}
      </HStack>
      <DataTable.Root<Session, SessionColumn>
        rows={sessions}
        columns={columns}
        rowKey={(s) => s.id}
        defaultSort={{ key: 'seen', desc: true }}
        label={t('user.ses.label', { name: u.name })}
        size="sm"
      >
        <DataTable.Table
          empty={
            <EmptyState.Root size="sm">
              <EmptyState.Indicator>
                <MonitorOffIcon />
              </EmptyState.Indicator>
              <EmptyState.Title>{t('user.ses.empty')}</EmptyState.Title>
              <EmptyState.Description>{t('user.ses.emptyHint', { name: u.name })}</EmptyState.Description>
            </EmptyState.Root>
          }
        />
      </DataTable.Root>
    </DetailPage.Panel>
  );
}
