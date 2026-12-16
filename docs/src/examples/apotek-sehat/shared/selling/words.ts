import { dateNames, formatMoney, type I18n, type Lang, type Ymd } from '@wargasipil/san-ui-kit';
import type { PayKind } from './cart';
import type { Allergen, Medicine, Unit } from './data';
import type { SaleStatus } from './sales';
import type { SellKey } from './textsEn';

// The words of the selling examples that come from their data: units,
// packs, allergies, payment kinds and sale states, in the user's language.

type T = I18n<SellKey>['t'];

export const money = (value: number, lang: Lang) => formatMoney(value, lang);

// dayMonth is a short date without the year: "14 Dec" / "14 Des".
export const dayMonth = (d: Ymd, lang: Lang) => `${d.day} ${dateNames[lang].months[d.month - 1]}`;

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export const unitText = (t: T, unit: Unit) => t(`sell.unit.${unit}`);

// packText is how a unit is packed: "Strip of 10 capsules" / "Strip 10 kapsul".
export const packText = (t: T, m: Medicine) =>
  capital(t('sell.pack', { unit: unitText(t, m.unit), n: m.contains, form: t(`sell.form.${m.form}`) }));

export const allergyText = (t: T, a: Allergen) => t(`sell.allergy.${a}`);

export const payText = (t: T, pay: PayKind) => t(`sell.payKind.${pay}`);

export const statusText = (t: T, s: SaleStatus) => t(`sell.status.${s}`);

// statusTone maps a sale's state to the kit's status colours: done green,
// unpaid amber, draft grey, refunded red.
const tones = { done: 'passed', unpaid: 'warning', draft: 'pending', refunded: 'failed' } as const;
export const statusTone = (s: SaleStatus) => tones[s];
