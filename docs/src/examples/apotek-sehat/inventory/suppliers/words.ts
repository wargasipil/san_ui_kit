import { dateNames, formatShortDate, type I18n, type Lang, type Ymd } from '@wargasipil/san-ui-kit';
import type { Debt } from './ledger';
import type { SupKey } from './messages';

// How the supplier pages word money, dates and what is owed.

type Words = Pick<I18n<SupKey>, 't' | 'n' | 'lang'>;

// dayMonth is "20 Dec" / "20 Des": a due day this year needs no year.
export const dayMonth = (d: Ymd, lang: Lang) => `${d.day} ${dateNames[lang].months[d.month - 1]}`;

export const dateText = (d: Ymd, lang: Lang) => formatShortDate(d, lang);

// millions is a big amount in short: "Rp 186,4 jt" / "Rp 186.4M".
export function millions(amount: number, { t, lang }: Pick<Words, 't' | 'lang'>): string {
  const n = (amount / 1_000_000).toLocaleString(lang === 'id' ? 'id-ID' : 'en-US', { maximumFractionDigits: 1 });
  return t('sup.millions', { n });
}

// dueLine is the line under a supplier's debt: how late, or when it is due.
export function dueLine(debt: Debt, { t, n, lang }: Words): string {
  if (debt.state === 'late') return n('sup.lateBy', debt.lateDays);
  return debt.due ? t('sup.dueOn', { date: dayMonth(debt.due, lang) }) : '';
}

// debtColor colours an amount by its state: red when late, amber when due soon.
export const debtColor = (state: Debt['state']) => (state === 'late' ? 'red.fg' : state === 'soon' ? 'orange.fg' : 'ink');

// initialsOf is the logo's text: the first letters of the first two words ("RS").
export function initialsOf(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');
}
