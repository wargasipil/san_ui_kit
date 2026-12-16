import { useBreakpointValue } from '@chakra-ui/react';
import { AppShell, type MenuTree, useT } from '@wargasipil/san-ui-kit';
import { useMemo, useState } from 'react';
import { dashboardHref, exampleParam } from '../../shared/links';
import type { AppKey } from '../../shared/messages';
import { ShopFrame, shopName } from '../../shared/ShopFrame';
import { shopMenuOf } from '../../shared/shopMenu';
import { cashierPages, menuHref, menuPages, readRole } from './dashboard';
import { clock, type Period, type Role } from './data';
import { OwnerView } from './parts/OwnerView';
import { CashierView } from './parts/CashierView';
import { RoleSwitch } from './parts/RoleSwitch';

// The shop's home page (Dasbor), one per role (design entry D8):
//   - the owner or an admin sees the shop's health: four tiles with their
//     change, the 7-day revenue chart, Needs action (each line opens the
//     page where it is handled), best sellers, per cashier, recent activity;
//   - a cashier sees her own shift only (her sales, items, last sale, sales
//     per hour, For this shift) with a short menu; her performance over a
//     week or a month is the same page with another period.
// The signed-in person's role picks the view in an app; this example has a
// switch (and ?role=owner|cashier in its link) to show both. The clock is
// fixed (see data.ts).
export default function ShopDashboardPage() {
  const { t, lang } = useT<AppKey>();
  const [role, setRole] = useState<Role>(() => readRole(exampleParam('role')));
  const [period, setPeriod] = useState<Period>('today');
  const phone = useBreakpointValue({ base: true, md: false }, { ssr: false }) ?? false;
  const day = new Date(clock.year, clock.month - 1, clock.day).toLocaleDateString(lang === 'id' ? 'id-ID' : 'en-US', {
    weekday: 'long',
  });
  // The cashier's short menu: the top pages she works in.
  const cashierMenu = useMemo<MenuTree>(
    () => shopMenuOf(t).filter((n) => 'value' in n && cashierPages.includes(String(n.value))),
    [t],
  );

  const switchRole = (r: Role) => {
    setRole(r);
    setPeriod('today');
    // Keep the role in the link, so a reload shows the same dashboard.
    if (typeof history !== 'undefined') history.replaceState(null, '', dashboardHref(r));
  };
  const navigate = (page: string) => {
    const href = menuHref(page);
    if (href) location.hash = href;
  };
  const cashier = role === 'cashier';

  return (
    <ShopFrame
      page="home"
      pages={menuPages}
      onNavigate={navigate}
      menu={cashier ? cashierMenu : undefined}
      user={cashier ? 'Dewi' : 'Rina'}
    >
      <AppShell.Page>
        <RoleSwitch value={role} onChange={switchRole} />
        {cashier ? (
          <CashierView period={period} onPeriod={setPeriod} phone={phone} day={day} />
        ) : (
          <OwnerView period={period} onPeriod={setPeriod} phone={phone} day={day} shop={shopName} />
        )}
      </AppShell.Page>
    </ShopFrame>
  );
}
