import { daysBetween, formatHm, type I18n } from '@wargasipil/san-ui-kit';
import { customerOf, today } from '../../shared/selling/data';
import type { Sale } from '../../shared/selling/sales';
import { dayMonth, payText } from '../../shared/selling/words';
import type { OrdersKey } from './messages';

// The lines of a sale's card on phones: who bought ("Walk-in" without a
// customer), the number with the time and cashier, and the items with the
// payment ("3 items · Cash", "1 item · Pay later, 30 days").

type Texts = Pick<I18n<OrdersKey>, 't' | 'lang'>;

export const buyerOf = (t: Texts['t'], s: Sale) => customerOf(s.customer)?.name ?? t('ord.walkIn');

// creditDays is how many days a credit sale has to be paid (0 without a due date).
export const creditDays = (s: Pick<Sale, 'date' | 'due'>) => (s.due ? daysBetween(s.date, s.due) - 1 : 0);

const sameDay = (a: Sale['date'], b: Sale['date']) => a.year === b.year && a.month === b.month && a.day === b.day;

// whenText is the time (and the date when it is not today) and the cashier.
export function whenText({ t, lang }: Texts, s: Sale): string {
  const time = formatHm(s.time);
  const at = sameDay(s.date, today) ? time : `${dayMonth(s.date, lang)} ${time}`;
  return t('ord.cardWhen', { at, cashier: s.cashier });
}

// itemsPayText is "3 items · Cash"; a credit sale shows its days to pay.
export function itemsPayText(t: Texts['t'], s: Sale): string {
  const n = s.lines.length;
  const items = n === 1 ? t('ord.itemOne') : t('ord.itemMany', { n });
  const pay = s.pay === 'credit' && s.due ? t('ord.payCredit', { n: creditDays(s) }) : payText(t, s.pay);
  return `${items} · ${pay}`;
}
