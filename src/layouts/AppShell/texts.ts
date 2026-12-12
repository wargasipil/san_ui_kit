import type { KitKey } from '../../i18n/translate';

// The kit texts of AppShell; AppShell.Root's `translations` overrides them.
export const appShellTexts = {
  navLabel: 'nav.label',
  menu: 'nav.menu',
  searchMenu: 'nav.search',
  noResults: 'nav.noResults',
  collapse: 'nav.collapse',
  expand: 'nav.expand',
  more: 'nav.more',
  top: 'nav.top',
  back: 'page.back',
  search: 'search.label',
  searchPlaceholder: 'search.placeholder',
  searchClose: 'search.close',
  account: 'account.label',
} as const satisfies Record<string, KitKey>;

export type AppShellTextName = keyof typeof appShellTexts;
