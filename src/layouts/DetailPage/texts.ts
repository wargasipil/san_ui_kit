import type { Translations } from '../../i18n/context';
import type { KitKey } from '../../i18n/translate';

// detailPageTexts maps each text of DetailPage to its kit text key.
export const detailPageTexts = {
  back: 'page.back',
  sections: 'detail.sections',
  needsAction: 'detail.needsAction',
  more: 'detail.more',
} as const satisfies Record<string, KitKey>;

export type DetailPageTextName = keyof typeof detailPageTexts;
export type DetailPageTranslations = Translations<DetailPageTextName>;
