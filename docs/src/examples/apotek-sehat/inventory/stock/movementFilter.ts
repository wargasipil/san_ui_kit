import { addDays, compareYmd, textMatch } from '@wargasipil/san-ui-kit';
import { medicineOf, type Movement, type MovementKind, today } from './data';

// The Stock movements page as pure functions: the period, the type and
// warehouse filter (plus a batch or a medicine a link opened it on) and the
// search.

// KindGroup is a type in the list: a move is one type, in or out.
export type KindGroup = 'sale' | 'receipt' | 'move' | 'count' | 'return' | 'disposal';
export const kindGroups: readonly KindGroup[] = ['sale', 'receipt', 'move', 'count', 'return', 'disposal'];

export const groupOf = (k: MovementKind): KindGroup => (k === 'moveIn' || k === 'moveOut' ? 'move' : k);

export type Period = 'today' | 'week' | 'all';
export const periods: readonly Period[] = ['today', 'week', 'all'];

export function inPeriod(m: Movement, p: Period): boolean {
  if (p === 'all') return true;
  if (p === 'today') return compareYmd(m.date, today) === 0;
  return compareYmd(m.date, addDays(today, -6)) >= 0;
}

export interface MovementFilter {
  kind: KindGroup | null;
  warehouse: string | null;
  batch: string | null;
  sku: string | null;
}

export const noMovementFilter: MovementFilter = { kind: null, warehouse: null, batch: null, sku: null };

export const filterCount = (f: MovementFilter) => Object.values(f).filter((v) => v !== null).length;

export function shownMovements(list: readonly Movement[], period: Period, f: MovementFilter): Movement[] {
  return list.filter(
    (m) =>
      inPeriod(m, period) &&
      (!f.kind || groupOf(m.kind) === f.kind) &&
      (!f.warehouse || m.warehouse === f.warehouse) &&
      (!f.batch || m.batch === f.batch) &&
      (!f.sku || m.sku === f.sku),
  );
}

export const searchMovement = textMatch<Movement>((m) => [medicineOf(m.sku).name, m.sku, m.batch, m.ref]);

// dayKey groups the cards of a day on phones: "2026-12-14".
export const dayKey = (m: Movement) =>
  `${m.date.year}-${String(m.date.month).padStart(2, '0')}-${String(m.date.day).padStart(2, '0')}`;
