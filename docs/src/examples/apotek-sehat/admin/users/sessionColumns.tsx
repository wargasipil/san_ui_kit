import { Badge, Button, chakra, HStack, Stack } from '@chakra-ui/react';
import { type Column, type I18n, SanIcon } from '@wargasipil/san-ui-kit';
import { LogOutIcon, MonitorIcon, SmartphoneIcon, TabletIcon } from 'lucide-react';
import type { DeviceKind, Session } from './data';
import type { UserKey } from './messages';
import { seenText } from './words';

export type SessionColumn = 'device' | 'place' | 'seen' | 'actions';

const deviceIcons: Record<DeviceKind, typeof MonitorIcon> = { desktop: MonitorIcon, phone: SmartphoneIcon, tablet: TabletIcon };

interface SessionColumnsOptions extends Pick<I18n<UserKey>, 't' | 'lang'> {
  onSignOut(s: Session): void;
}

// sessionColumns are the columns of the active sessions (Detail pages rule
// 7): the device with its kind (and "This device" on the one the page runs
// on), the place, when it was last used, and a Sign out button on each
// device but this one. On phones a card shows the device with the place and
// time under it, and the button.
export function sessionColumns({ t, lang, onSignOut }: SessionColumnsOptions): Column<Session, SessionColumn>[] {
  const seen = (s: Session) => (s.current ? t('user.ses.now') : seenText(s.seen, lang));
  return [
    {
      key: 'device',
      header: t('user.ses.col.device'),
      value: (s) => s.device,
      cell: (s) => (
        <HStack gap="3" minW="0">
          <SanIcon icon={deviceIcons[s.kind]} color="brand.fg" />
          <Stack gap="0" minW="0">
            <HStack gap="2">
              <chakra.span color="ink" fontWeight="medium" truncate>
                {s.device}
              </chakra.span>
              {s.current && (
                <Badge colorPalette="green" variant="subtle" size="sm">
                  {t('user.ses.this')}
                </Badge>
              )}
            </HStack>
            <chakra.span textStyle="xs" color="ink.muted">
              {t(`user.device.${s.kind}`)}
            </chakra.span>
          </Stack>
        </HStack>
      ),
      card: 'title',
    },
    { key: 'place', header: t('user.ses.col.place'), value: (s) => s.place },
    { key: 'seen', header: t('user.ses.col.seen'), value: (s) => s.seen, cell: seen, descFirst: true },
    {
      key: 'actions',
      header: '',
      sortable: false,
      width: '9rem',
      card: 'badge',
      cell: (s) =>
        s.current ? null : (
          <Button
            size="sm"
            variant="outline"
            aria-label={t('user.ses.signOutOf', { device: s.device })}
            onClick={(e) => {
              e.stopPropagation();
              onSignOut(s);
            }}
            data-testid={`sign-out-${s.id}`}
          >
            <LogOutIcon />
            {t('user.ses.signOut')}
          </Button>
        ),
    },
  ];
}
