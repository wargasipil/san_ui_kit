import { type I18n, type MenuTree, type NotificationItem } from '@wargasipil/san-ui-kit';
import {
  BoxesIcon,
  ChartColumnIcon,
  FileTextIcon,
  LayoutDashboardIcon,
  PillIcon,
  SettingsIcon,
  ShoppingCartIcon,
  UserIcon,
  UsersIcon,
  WalletIcon,
} from 'lucide-react';
import type { AppKey } from './messages';

type T = I18n<AppKey>['t'];

// The pharmacy shop's one menu tree (guidelines section 5): Inventory is a
// parent with its pages (stock, batches, categories, manufacturers,
// suppliers), then
// Customers; the financial statements are a parent, "Reports", with one page
// each (Detail pages rule 10), apart from the Analytics dashboard; Cash &
// bank (the shop's accounts) and the staff's user accounts follow them.
export const shopMenuOf = (t: T): MenuTree => [
  { value: 'home', label: t('shop.menu.home'), icon: <LayoutDashboardIcon /> },
  { value: 'sales', label: t('shop.menu.sales'), icon: <ShoppingCartIcon /> },
  { value: 'products', label: t('shop.menu.products'), icon: <PillIcon /> },
  {
    value: 'inventory',
    label: t('shop.menu.inventory'),
    icon: <BoxesIcon />,
    children: [
      { value: 'stock', label: t('shop.menu.stock') },
      { value: 'batches', label: t('shop.menu.batches') },
      { value: 'categories', label: t('shop.menu.categories') },
      { value: 'manufacturers', label: t('shop.menu.manufacturers') },
      { value: 'suppliers', label: t('shop.menu.suppliers') },
    ],
  },
  { value: 'customers', label: t('shop.menu.customers'), icon: <UserIcon /> },
  {
    items: [
      { value: 'analytics', label: t('shop.menu.analytics'), icon: <ChartColumnIcon /> },
      {
        value: 'reports',
        label: t('shop.menu.reports'),
        icon: <FileTextIcon />,
        children: [
          { value: 'balance', label: t('shop.menu.balance') },
          { value: 'profit', label: t('shop.menu.profit') },
          { value: 'cash', label: t('shop.menu.cash') },
          { value: 'equity', label: t('shop.menu.equity') },
        ],
      },
      { value: 'money', label: t('shop.menu.money'), icon: <WalletIcon /> },
      { value: 'users', label: t('shop.menu.users'), icon: <UsersIcon /> },
      { value: 'settings', label: t('shop.menu.settings'), icon: <SettingsIcon /> },
    ],
  },
];

// A few notifications for the shop's bell. An app reads them from its server.
export const shopNotesOf = (t: T): NotificationItem[] => [
  { id: 's1', title: t('shop.note.expiring'), source: t('shop.menu.products'), time: t('shop.min', { n: 5 }), status: 'failed' },
  { id: 's2', title: t('shop.note.lowStock'), source: t('shop.menu.products'), time: t('shop.min', { n: 40 }), status: 'warning' },
  { id: 's3', title: t('shop.note.closed'), source: t('shop.menu.reports'), date: new Date(Date.now() - 864e5), status: 'passed' },
];
