import type { Translations } from '../../i18n/context';
import type { KitKey } from '../../i18n/translate';

// formPageTexts maps each text of FormPage to its kit text key.
export const formPageTexts = {
  save: 'formPage.save',
  saveAndNew: 'formPage.saveAndNew',
  cancel: 'formPage.cancel',
  saving: 'formPage.saving',
  failed: 'formPage.failed',
  dirty: 'formPage.dirty',
  sections: 'formPage.sections',
  optional: 'formPage.optional',
  errors: 'formPage.errors',
} as const satisfies Record<string, KitKey>;

export type FormPageTextName = keyof typeof formPageTexts;
export type FormPageTranslations = Translations<FormPageTextName>;
