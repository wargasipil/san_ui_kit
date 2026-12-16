import { useBreakpointValue } from '@chakra-ui/react';
import { DetailPage, FactList, formatMoney, formatShortDate, SummaryTiles, useT } from '@wargasipil/san-ui-kit';
import { monthSales } from '../activity';
import type { Session, User } from '../data';
import type { UserKey } from '../messages';
import type { UserStore } from '../useUsers';
import { seenText } from '../words';
import { RoleBadge } from './RoleBadge';

export interface SummaryPanelProps {
  u: User;
  store: UserStore;
  // sessions are the user's devices, the latest first.
  sessions: readonly Session[];
}

// SummaryPanel is the first tab (guidelines section 5, "Detail pages", rule
// 5): when the person last signed in and on which device, a cashier's sales
// this month, the devices still signed in, then the plain facts. Phones
// show the first two tiles.
export function SummaryPanel({ u, store, sessions }: SummaryPanelProps) {
  const { t, lang } = useT<UserKey>();
  const phone = useBreakpointValue({ base: true, md: false }, { ssr: false }) ?? false;
  const signIn = store.activity.find((a) => a.user === u.id && a.kind === 'signIn');
  const device = signIn?.name ?? '';
  const sales = u.role === 'cashier' ? monthSales(store.activity, u.id, store.today) : null;
  const latest = sessions[0];

  const last = u.online
    ? { value: t('user.online'), context: t('user.tile.lastOnline', { device: latest?.device ?? device }) }
    : u.lastSignIn
      ? { value: seenText(u.lastSignIn, lang), context: t('user.tile.lastContext', { device }) }
      : { value: t('user.tile.never'), context: t('user.tile.neverContext') };
  const devices = (
    <SummaryTiles.Tile
      label={t('user.tile.devices')}
      value={String(sessions.length)}
      context={latest ? t('user.tile.devicesContext', { device: latest.device }) : t('user.tile.noDevices')}
    />
  );

  return (
    <DetailPage.Panel value="summary">
      <SummaryTiles.Root mb="4">
        <SummaryTiles.Tile label={t('user.tile.last')} value={last.value} context={last.context} />
        {sales ? (
          <SummaryTiles.Tile
            label={t('user.tile.sales')}
            value={String(sales.count)}
            context={t('user.tile.salesContext', { amount: formatMoney(sales.total, lang) })}
          />
        ) : (
          devices
        )}
        {sales && !phone && devices}
      </SummaryTiles.Root>
      <FactList
        align="start"
        items={[
          { id: 'name', label: t('user.fact.name'), value: u.name },
          { id: 'email', label: t('user.fact.email'), value: u.email },
          { id: 'role', label: t('user.fact.role'), value: <RoleBadge role={u.role} /> },
          { id: 'branch', label: t('user.fact.branch'), value: t(`user.branch.${u.branch}`) },
          {
            id: 'added',
            label: t('user.fact.added'),
            value: u.addedBy
              ? t('user.fact.addedBy', { date: formatShortDate(u.added, lang), who: u.addedBy })
              : t('user.fact.addedShop', { date: formatShortDate(u.added, lang) }),
          },
        ]}
      />
    </DetailPage.Panel>
  );
}
