import type { Translations } from '../../i18n/context';
import type { KitKey } from '../../i18n/translate';

// warningBarTexts maps each text of WarningBar to its kit text key.
export const warningBarTexts = {
  label: 'warning.label',
  urgent: 'warning.urgent',
  soon: 'warning.soon',
  more: 'warning.more',
  less: 'warning.less',
} as const satisfies Record<string, KitKey>;

export type WarningBarTextName = keyof typeof warningBarTexts;
export type WarningBarTranslations = Translations<WarningBarTextName>;
