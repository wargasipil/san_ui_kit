import type { Ymd } from '@wargasipil/san-ui-kit';
import { type BuyOrder, fullyReceived, owedOf, paidOf, poStatus, poTotal } from '../../shared/buying/orders';

// A PO's way through its five steps (the track on its page) and the action
// that moves it on (the list's fast button, the page's main button).

export type StepKey = 'draft' | 'sent' | 'received' | 'paid' | 'closed';
export type StepState = 'done' | 'current' | 'todo';

export interface Step {
  key: StepKey;
  state: StepState;
}

export const stepKeys: readonly StepKey[] = ['draft', 'sent', 'received', 'paid', 'closed'];

// stepsOf: a step is done once the PO got past it (sent, everything
// received, paid in full, closed); the first one not done is current.
export function stepsOf(o: BuyOrder): Step[] {
  const done: Record<StepKey, boolean> = {
    draft: o.sent !== null,
    sent: o.sent !== null,
    received: fullyReceived(o),
    paid: paidOf(o) >= poTotal(o) && poTotal(o) > 0,
    closed: poStatus(o) === 'closed',
  };
  const current = stepKeys.find((k) => !done[k]);
  return stepKeys.map((key) => ({ key, state: done[key] ? 'done' : key === current ? 'current' : 'todo' }));
}

// NextAction is what moves a PO on: send a draft, receive the goods (the
// rest of them when part came), pay what is owed.
export type NextAction = 'send' | 'receive' | 'receiveRest' | 'pay';

export function nextAction(o: BuyOrder): NextAction | null {
  const s = poStatus(o);
  if (s === 'draft') return 'send';
  if (s === 'sent') return 'receive';
  if (s === 'partial') return 'receiveRest';
  if (s === 'received' && owedOf(o) > 0) return 'pay';
  return null;
}

// lateDays is how many days past the due day the bill is (0 when not late
// or nothing is owed).
export function lateDays(o: BuyOrder, due: Ymd | null, today: Ymd): number {
  if (!due || owedOf(o) === 0) return 0;
  const days = Math.round((Date.UTC(today.year, today.month - 1, today.day) - Date.UTC(due.year, due.month - 1, due.day)) / 864e5);
  return Math.max(0, days);
}

// canCancel: only a PO nothing came in on yet can be cancelled.
export const canCancel = (o: BuyOrder) => ['draft', 'sent'].includes(poStatus(o));

// canReturn: goods can go back once some came in.
export const canReturn = (o: BuyOrder) => ['partial', 'received', 'closed'].includes(poStatus(o));
