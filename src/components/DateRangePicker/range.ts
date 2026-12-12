import { addMonths, daysBetween, orderRange, sameDay, type Ymd } from '../../dates/calendar';
import type { RangePreset } from '../../dates/presets';

// The logic of DateRangePicker that needs no React.

// activePreset is the quick choice the chosen days match ("custom" when none
// does), or null while nothing is chosen.
export function activePreset(days: readonly Ymd[], presets: readonly RangePreset[], today: Ymd): string | null {
  if (days.length < 2) return days.length === 0 ? null : (presets.find((p) => p.range === null)?.id ?? null);
  const [s, e] = orderRange(days[0], days[1]);
  const hit = presets.find((p) => {
    const r = p.range?.(today);
    return r && sameDay(r[0], s) && sameDay(r[1], e);
  });
  return hit?.id ?? presets.find((p) => p.range === null)?.id ?? null;
}

// rangeFocus is the day the calendar opens on for a range: with two months
// the end's month is the second one shown, so both ends show for ranges up to
// two months long; with one month it is the end's month.
export function rangeFocus(days: readonly Ymd[], months: 1 | 2, fallback: Ymd): Ymd {
  const end = days[days.length - 1] ?? fallback;
  const start = days[0] ?? end;
  if (months === 1 || (start.year === end.year && start.month === end.month)) return end;
  return { ...addMonths(end, -1), day: 1 };
}

export interface RangeSummary {
  // start / end of what is chosen so far (end null after the first tap).
  start: Ymd | null;
  end: Ymd | null;
  days: number;
}

export function rangeSummary(days: readonly Ymd[]): RangeSummary {
  if (days.length === 0) return { start: null, end: null, days: 0 };
  if (days.length === 1) return { start: days[0], end: null, days: 1 };
  const [s, e] = orderRange(days[0], days[1]);
  return { start: s, end: e, days: daysBetween(s, e) };
}
