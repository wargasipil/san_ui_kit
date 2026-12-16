import { formatShortDate, type I18n, MINUS } from '@wargasipil/san-ui-kit';
import { changeOf, owed, type Sale, saleTotal } from '../../shared/selling/sales';
import type { TotalLine } from '../../shared/selling/parts/Totals';
import { money, payText } from '../../shared/selling/words';
import type { OrdersKey } from './messages';

// paymentLines are the lines of a sale's Payment card: subtotal, discount,
// the total, then by kind of sale what was paid and the change, what is
// still owed and by when, or what was refunded.
export function paymentLines({ t, lang }: Pick<I18n<OrdersKey>, 't' | 'lang'>, s: Sale): TotalLine[] {
  const total = saleTotal(s);
  const lines: TotalLine[] = [
    { id: 'subtotal', label: t('ord.subtotal'), value: money(total, lang), tone: 'muted' },
    { id: 'discount', label: t('ord.discount'), value: `${MINUS} ${money(0, lang)}`, tone: 'muted' },
    { id: 'total', label: t('ord.total'), value: money(total, lang), tone: 'total' },
  ];
  if (s.status === 'draft') return lines;
  if (s.pay === 'credit') {
    lines.push(
      { id: 'due', label: t('ord.due'), value: s.due ? formatShortDate(s.due, lang) : '—', tone: 'muted' },
      { id: 'paid', label: t('ord.paidSoFar'), value: money(s.paid, lang), tone: 'muted' },
    );
    if (s.status === 'unpaid') lines.push({ id: 'owed', label: t('ord.owed'), value: money(owed(s), lang), tone: 'warn' });
  } else if (s.pay === 'cash') {
    lines.push(
      { id: 'paid', label: t('ord.paidCash'), value: money(s.paid, lang), tone: 'muted' },
      { id: 'change', label: t('ord.change'), value: money(changeOf(s), lang), tone: 'muted' },
    );
  } else {
    lines.push({ id: 'paid', label: t('ord.paidBy', { method: payText(t, s.pay) }), value: money(total, lang), tone: 'muted' });
  }
  if (s.status === 'refunded') {
    lines.push({ id: 'refunded', label: t('ord.refundedAmount'), value: `${MINUS} ${money(total, lang)}`, tone: 'warn' });
  }
  return lines;
}
