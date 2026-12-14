import { formatShortDate, type I18n, type Lang, type Ymd } from '@wargasipil/san-ui-kit';
import { medicineOf } from './data';
import type { WhKey } from './messages';

// How the pages show counts, money and dates.

export function number(n: number, lang: Lang): string {
  return n.toLocaleString(lang === 'id' ? 'id-ID' : 'en-US');
}

// millions rounds a stock value to whole millions of rupiah: "Rp 212 jt".
export const millions = ({ t, lang }: Pick<I18n<WhKey>, 't' | 'lang'>, value: number) =>
  t('wh.millions', { n: number(Math.round(value / 1e6), lang) });

export const dateText = (d: Ymd, lang: Lang) => formatShortDate(d, lang);

// qtyText is a quantity with the medicine's unit: "140 strip", "24 box".
export const qtyText = ({ t, lang }: Pick<I18n<WhKey>, 't' | 'lang'>, n: number, sku: string) =>
  t('wh.qty', { n: number(n, lang), unit: t(`wh.unit.${medicineOf(sku).unit}` as WhKey) });
