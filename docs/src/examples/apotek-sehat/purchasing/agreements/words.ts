import { formatMoney, formatRange, formatShortDate, type I18n } from '@wargasipil/san-ui-kit';
import { type Agreement, agreementStatus, type BuyUnit, daysLeft } from '../../shared/buying/data';
import type { Conflict } from './form';
import type { AgrPageKey } from './messages';

// The words the list and the form show for an agreement: its unit, its
// period, its status and a line's conflict.

type T = I18n<AgrPageKey>['t'];
type Lang = I18n<AgrPageKey>['lang'];

export const unitText = (t: T, u: BuyUnit) => t(`agr.unit.${u}`);

// periodText is "1 Jan – 31 Dec 2026", or "1 Jan 2027 –" with no end.
export function periodText(a: Pick<Agreement, 'from' | 'to'>, lang: Lang): string {
  return a.to ? formatRange(a.from, a.to, lang) : `${formatShortDate(a.from, lang)} –`;
}

export function statusText(t: T, a: Agreement): string {
  const s = agreementStatus(a);
  return s === 'ending' ? t('agr.status.ending', { n: daysLeft(a) ?? 0 }) : t(`agr.status.${s}`);
}

export const money = (n: number, lang: Lang) => formatMoney(n, lang);

export function conflictText(t: T, lang: Lang, c: Conflict): string {
  if (c.kind === 'line') return t('agr.dupLine', { n: c.n });
  const a = c.agreement;
  return a.to
    ? t('agr.overlapUntil', { id: a.id, date: formatShortDate(a.to, lang) })
    : t('agr.overlapOpen', { id: a.id, date: formatShortDate(a.from, lang) });
}
