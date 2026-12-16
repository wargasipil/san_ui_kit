import { formatMoney, type I18n, type Lang } from '@wargasipil/san-ui-kit';
import type { Unit } from '../../shared/stock/data';
import type { AnaKey } from './messages';

// How the Analytics page writes its numbers: whole money ("Rp 8.256.000"),
// short money for phones and the chart's axis ("Rp 8,26 jt", "936 rb"),
// percentages, quantities with their unit ("86 box") and counts.

export type Words = Pick<I18n<AnaKey>, 't' | 'lang'>;

export const number = (n: number, lang: Lang) => n.toLocaleString(lang === 'id' ? 'id-ID' : 'en-US');
export const money = (n: number, lang: Lang) => formatMoney(n, lang);
export const percent = (fraction: number) => `${Math.round(fraction * 100)}%`;

// compact is a number in thousands or millions with three digits at most:
// "59,4 jt", "8,26 jt", "936 rb", "0" (the words come from the messages).
export function compact({ t, lang }: Words, n: number): string {
  const abs = Math.abs(n);
  const [scale, key] = abs >= 1e6 ? [1e6, 'ana.million'] : abs >= 1e3 ? [1e3, 'ana.thousand'] : [1, ''];
  if (!key) return number(n, lang);
  const v = n / scale;
  const digits = Math.abs(v) >= 100 ? 0 : Math.abs(v) >= 10 ? 1 : 2;
  const text = Number(v.toFixed(digits)).toLocaleString(lang === 'id' ? 'id-ID' : 'en-US', { maximumFractionDigits: digits });
  return t(key as AnaKey, { n: text });
}

// shortMoney is compact with "Rp": "Rp 8,26 jt".
export const shortMoney = (w: Words, n: number) => `Rp ${compact(w, n)}`;

// qtyText is a quantity with its unit: "86 box", "22 botol" / "22 bottles".
export const qtyText = ({ t, lang }: Words, n: number, unit: Unit) =>
  t(`ana.qty.${unit}` as AnaKey, { n: number(n, lang) });
