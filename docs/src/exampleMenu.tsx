import type { I18n, MenuItem, MenuTree } from '@wargasipil/san-ui-kit';
import {
  ChartColumnIcon,
  HouseIcon,
  LogInIcon,
  PackageIcon,
  PlayIcon,
  SettingsIcon,
  ShieldCheckIcon,
  ShoppingCartIcon,
  TruckIcon,
  WalletIcon,
} from 'lucide-react';
import type { ComponentType } from 'react';
import type { SiteKey } from './messages';
import { exampleApps, hrefOf } from './routes';

// The Examples part of the docs' menu: App > Context > Page. The kit's menu
// has two levels (a parent and its pages), so each app is a group with a
// heading ("Examples · Apotek Sehat"), each of its contexts a parent and the
// pages inside it; the phone's menu sheet shows the same tree.

const contextIcon: Record<string, ComponentType> = {
  selling: ShoppingCartIcon,
  inventory: PackageIcon,
  purchasing: TruckIcon,
  finance: WalletIcon,
  reports: ChartColumnIcon,
  admin: ShieldCheckIcon,
  home: HouseIcon,
  runs: PlayIcon,
  settings: SettingsIcon,
  auth: LogInIcon,
};

export function exampleMenuOf(t: I18n<SiteKey>['t']): MenuTree {
  return exampleApps.map(({ app, contexts }) => ({
    label: t('examples.heading', { app: t(`examples.app.${app}` as SiteKey) }),
    items: contexts.map(({ context, pages }): MenuItem => {
      const Icon = contextIcon[context] ?? PackageIcon;
      return {
        value: `examples/${app}/${context}`,
        label: t(`examples.context.${context}` as SiteKey),
        icon: <Icon />,
        children: pages.map((page) => {
          const slug = `examples/${app}/${context}/${page}`;
          return { value: slug, label: t(`page.${slug}` as SiteKey), href: hrefOf(slug) };
        }),
      };
    }),
  }));
}
