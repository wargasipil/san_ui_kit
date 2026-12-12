import type { Translations } from '../../i18n/context';
import type { KitKey } from '../../i18n/translate';

// The texts of PasswordInput: each name maps to its kit key; the
// `translations` prop replaces any of them.
export const passwordInputTexts = {
  show: 'password.show',
  hide: 'password.hide',
  strength: 'password.strength',
  weak: 'password.weak',
  fair: 'password.fair',
  strong: 'password.strong',
  veryStrong: 'password.veryStrong',
  rules: 'password.rules',
  ruleLength: 'password.ruleLength',
  ruleNumber: 'password.ruleNumber',
  ruleCapital: 'password.ruleCapital',
  ruleMet: 'password.ruleMet',
  ruleUnmet: 'password.ruleUnmet',
} as const satisfies Record<string, KitKey>;

export type PasswordInputTexts = keyof typeof passwordInputTexts;
export type PasswordInputTranslations = Translations<PasswordInputTexts>;
