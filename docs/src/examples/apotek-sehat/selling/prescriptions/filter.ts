import { textMatch } from '@wargasipil/san-ui-kit';
import { customerOf, type Rx, rxStatus, type RxStatus } from './selling';

// The Prescriptions list's quick status chips, their counts, the search and
// the status colours.

export type RxQuick = RxStatus | 'all';
export const rxQuicks: RxQuick[] = ['active', 'done', 'expired', 'cancelled', 'all'];

export function rxCounts(list: readonly Rx[]): Record<RxQuick, number> {
  const out: Record<RxQuick, number> = { active: 0, done: 0, expired: 0, cancelled: 0, all: list.length };
  for (const r of list) out[rxStatus(r)]++;
  return out;
}

export const searchRx = textMatch<Rx>((r) => [r.no, customerOf(r.patient)?.name ?? r.patient, r.doctor]);

// The status colours: active green, done blue, expired red, cancelled grey.
const tones = { active: 'passed', done: 'info', expired: 'failed', cancelled: 'skipped' } as const;
export const rxTone = (s: RxStatus) => tones[s];
