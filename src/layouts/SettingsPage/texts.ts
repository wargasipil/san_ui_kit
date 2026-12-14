import type { Translations } from '../../i18n/context';
import type { KitKey } from '../../i18n/translate';

// settingsPageTexts maps each text of SettingsPage to its kit text key.
export const settingsPageTexts = {
  sections: 'settingsPage.sections',
  back: 'settingsPage.back',
  unsaved: 'settingsPage.unsaved',
  unsavedShort: 'settingsPage.unsavedShort',
  discard: 'settingsPage.discard',
  save: 'settingsPage.save',
  saving: 'settingsPage.saving',
  saveFailed: 'settingsPage.saveFailed',
  leaveTitle: 'settingsPage.leaveTitle',
  leaveText: 'settingsPage.leaveText',
  leave: 'settingsPage.leave',
  stay: 'settingsPage.stay',
} as const satisfies Record<string, KitKey>;

export type SettingsPageTextName = keyof typeof settingsPageTexts;
export type SettingsPageTranslations = Translations<SettingsPageTextName>;
