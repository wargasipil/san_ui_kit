import { formatMoney, type I18n } from '@wargasipil/san-ui-kit';
import { compactParts } from './dashboard';
import type { Unit } from './data';
import type { SdKey } from './messages';

// How the dashboard writes its numbers: whole money ("Rp 4.812.000"), short
// money for the phone's tiles and the lists ("Rp 4,81 jt") and counts.

export type Words = Pick<I18n<SdKey>, 't' | 'lang'>;

export const money = ({ lang }: Words, n: number) => formatMoney(n, lang);

export const number = ({ lang }: Words, n: number) => n.toLocaleString(lang === 'id' ? 'id-ID' : 'en-US');

// shortMoney is money in millions or thousands: "Rp 4,81 jt", "Rp 936 rb".
export function shortMoney({ t, lang }: Words, n: number): string {
  const { n: text, scale } = compactParts(n, lang);
  if (scale === 'million') return t('sd.million', { n: text });
  if (scale === 'thousand') return t('sd.thousand', { n: text });
  return t('sd.plain', { n: text });
}

// qtyKey is the text of a quantity in its unit: "42 strip", "11 botol".
export const qtyKey = (unit: Unit): SdKey => `sd.qty.${unit}`;
