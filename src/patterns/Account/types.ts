import type { MouseEvent, ReactNode } from 'react';
import type { Translations } from '../../i18n/context';
import type { KitKey } from '../../i18n/translate';

// The data of the account parts. The app gives the signed-in user, its own
// rows and notification types, and gets callbacks; the theme and language are
// read from and set on SanProvider.

export interface AccountProfile {
  name: string;
  // subtitle is a second line (full name and role, an e-mail address).
  subtitle?: string;
  // avatar is a photo URL; without it the person icon shows (never initials).
  avatar?: string;
}

// AccountLink is an app-provided row: a link or a button with a chevron, an
// optional value on the right ("2" devices, "v0.3.0").
export interface AccountLink {
  value: string;
  label: string;
  // icon is a Lucide icon (brand coloured by the kit).
  icon?: ReactNode;
  // detail shows on the right, before the chevron.
  detail?: ReactNode;
  href?: string;
  onSelect?(details: { event: MouseEvent<HTMLElement> }): void;
}

// AccountNotificationType is one kind of notification the user can switch
// on or off ("Run failed").
export interface AccountNotificationType {
  value: string;
  label: string;
  icon?: ReactNode;
  enabled: boolean;
}

export interface AccountNotificationChangeDetails {
  value: string;
  enabled: boolean;
}

export interface AccountNavigateDetails {
  event: MouseEvent<HTMLElement>;
}

export const accountTexts = {
  account: 'account.label',
  menu: 'account.menu',
  appearance: 'account.appearance',
  theme: 'account.theme',
  language: 'account.language',
  notifications: 'account.notifications',
  section: 'account.section',
  signOut: 'account.signOut',
  signOutTitle: 'account.signOutTitle',
  signOutMessage: 'account.signOutMessage',
  light: 'theme.light',
  dark: 'theme.dark',
  system: 'theme.system',
  en: 'lang.en',
  id: 'lang.id',
  loading: 'loading.label',
  slow: 'loading.slow',
} as const satisfies Record<string, KitKey>;

export type AccountTextName = keyof typeof accountTexts;
export type AccountTranslations = Translations<AccountTextName>;
