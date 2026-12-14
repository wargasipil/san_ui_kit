import type { Translations } from '../../i18n/context';
import type { KitKey } from '../../i18n/translate';

// quickFilterTexts maps each text of QuickFilter to its kit text key (the
// phone sheet's close button; the rest are the app's labels).
export const quickFilterTexts = {
  close: 'quick.close',
} as const satisfies Record<string, KitKey>;

export type QuickFilterTranslations = Translations<keyof typeof quickFilterTexts>;
