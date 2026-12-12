import type { Translations } from '../../i18n/context';
import type { KitKey } from '../../i18n/translate';

// jobDialogTexts maps each text of JobDialog to its kit text key.
export const jobDialogTexts = {
  note: 'job.note',
  cancel: 'job.cancel',
  step: 'job.step',
  amount: 'job.amount',
  left: 'job.left',
  seconds: 'job.seconds',
  minutes: 'job.minutes',
  hours: 'job.hours',
  failed: 'job.failed',
} as const satisfies Record<string, KitKey>;

export type JobDialogTextName = keyof typeof jobDialogTexts;
export type JobDialogTranslations = Translations<JobDialogTextName>;
