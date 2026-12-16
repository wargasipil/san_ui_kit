import { formatMoney, formatShortDate, type I18n, type Lang, type Ymd } from '@wargasipil/san-ui-kit';
import { medicineOf, startWarehouses } from './data';
import type { StkKey } from './messages';

// How the pages show counts, quantities, money, dates and warehouses.

export type T = I18n<StkKey>['t'];
export type Words = Pick<I18n<StkKey>, 't' | 'lang'>;

export const number = (n: number, lang: Lang) => n.toLocaleString(lang === 'id' ? 'id-ID' : 'en-US');

export const dateText = (d: Ymd, lang: Lang) => formatShortDate(d, lang);
// dayMonth is a date without its year: "14 Dec" / "14 Des".
export const dayMonth = (d: Ymd, lang: Lang) => formatShortDate(d, lang).replace(/ \d{4}$/, '');
export const money = (n: number, lang: Lang) => formatMoney(n, lang);

// qtyText is a quantity with the medicine's unit: "40 strip", "6 bottles".
export const qtyText = ({ t, lang }: Words, n: number, sku: string) =>
  t('stk.qty', { n: number(n, lang), unit: t(`stk.unit.${medicineOf(sku).unit}`) });

// signedQty puts + or − before a change: "+30 box", "−3 strip".
export const signedQty = (w: Words, n: number, sku: string) => `${n > 0 ? '+' : '−'}${qtyText(w, Math.abs(n), sku)}`;

// warehouseName is a warehouse's name by its id (the id when unknown).
export const warehouseName = (id: string) => startWarehouses.find((w) => w.id === id)?.name ?? id;

// routeText is a move's way: "Gudang belakang → depan" (a first word both
// names share is said once).
export function routeText(from: string, to: string): string {
  const a = warehouseName(from);
  const b = warehouseName(to);
  const first = a.split(' ')[0];
  return `${a} → ${b.startsWith(`${first} `) ? b.slice(first.length + 1) : b}`;
}
