import { dateNames, formatMoney, type I18n, type Lang, type Ymd } from '@wargasipil/san-ui-kit';
import type { BuyUnit } from '../../shared/buying/data';
import { type BuyOrder, orderedQty, type PoStatus, receivedQty } from '../../shared/buying/orders';
import type { PoKey } from './messages';

// How the Purchase orders pages word their data: money, dates, units, the
// PO states and how much came in.

type T = I18n<PoKey>['t'];

export const money = (value: number, lang: Lang) => formatMoney(value, lang);

// dayMonth is a short date without the year: "12 Dec" / "12 Des".
export const dayMonth = (d: Ymd, lang: Lang) => `${d.day} ${dateNames[lang].months[d.month - 1]}`;

export const unitText = (t: T, unit: BuyUnit) => t(`po.unit.${unit}`);

export const statusText = (t: T, s: PoStatus) => t(`po.status.${s}`);

// The kit's colours per state: draft grey, sent blue, partly received
// amber, received (bill open) green, closed grey, cancelled red.
const tones = {
  draft: 'pending',
  sent: 'info',
  partial: 'warning',
  received: 'passed',
  closed: 'skipped',
  cancelled: 'failed',
} as const;
export const statusTone = (s: PoStatus) => tones[s];

// unitOfLines is the one unit every line is in, or null when they differ.
export function unitOfLines(lines: readonly { unit: BuyUnit }[]): BuyUnit | null {
  const units = new Set(lines.map((l) => l.unit));
  return units.size === 1 ? lines[0].unit : null;
}

// countText is an amount in the lines' unit: "40 box", else "40 items".
export function countText(t: T, n: number, unit: BuyUnit | null): string {
  return unit ? `${n} ${unitText(t, unit)}` : t('po.items', { n });
}

// receivedText is how much of a PO came in: "50/90 box".
export function receivedText(t: T, o: BuyOrder): string {
  return countText(t, receivedQty(o), unitOfLines(o.lines)).replace(/^\d+/, `${receivedQty(o)}/${orderedQty(o)}`);
}
