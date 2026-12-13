import type { Translations } from '../../i18n/context';
import type { KitKey } from '../../i18n/translate';

// formDialogTexts maps each text of FormDialog to its kit text key.
export const formDialogTexts = {
  save: 'formDialog.save',
  cancel: 'formDialog.cancel',
  saving: 'formDialog.saving',
  close: 'formDialog.close',
  failed: 'formDialog.failed',
} as const satisfies Record<string, KitKey>;

export type FormDialogTextName = keyof typeof formDialogTexts;
export type FormDialogTranslations = Translations<FormDialogTextName>;
