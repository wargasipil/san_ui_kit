import { describe, expect, it } from 'vitest';
import { ymd } from '../../dates/calendar';
import { defaultRangePresets } from '../../dates/presets';
import { activePreset, rangeFocus, rangeSummary } from './range';

const today = ymd(2026, 12, 13);

describe('rangeSummary', () => {
  it('counts both ends and swaps an end chosen before the start', () => {
    expect(rangeSummary([ymd(2026, 11, 14), ymd(2026, 12, 13)])).toEqual({
      start: ymd(2026, 11, 14),
      end: ymd(2026, 12, 13),
      days: 30,
    });
    expect(rangeSummary([ymd(2026, 12, 20), ymd(2026, 12, 7)])).toEqual({
      start: ymd(2026, 12, 7),
      end: ymd(2026, 12, 20),
      days: 14,
    });
  });

  it('says what is chosen so far', () => {
    expect(rangeSummary([])).toEqual({ start: null, end: null, days: 0 });
    expect(rangeSummary([today])).toEqual({ start: today, end: null, days: 1 });
  });
});

describe('activePreset', () => {
  it('marks the quick choice the days match, else Custom', () => {
    expect(activePreset([ymd(2026, 11, 14), today], defaultRangePresets, today)).toBe('last30');
    expect(activePreset([ymd(2026, 12, 7), today], defaultRangePresets, today)).toBe('last7');
    expect(activePreset([ymd(2026, 11, 1), ymd(2026, 11, 30)], defaultRangePresets, today)).toBe('lastMonth');
    expect(activePreset([ymd(2026, 12, 2), ymd(2026, 12, 5)], defaultRangePresets, today)).toBe('custom');
    expect(activePreset([ymd(2026, 12, 2)], defaultRangePresets, today)).toBe('custom');
    expect(activePreset([], defaultRangePresets, today)).toBeNull();
  });

  it('is null without a Custom choice when nothing matches', () => {
    const presets = defaultRangePresets.filter((p) => p.range !== null);
    expect(activePreset([ymd(2026, 12, 2), ymd(2026, 12, 5)], presets, today)).toBeNull();
  });
});

describe('rangeFocus', () => {
  it('shows the end in the second of two months, or alone with one month', () => {
    const last30 = [ymd(2026, 11, 14), today];
    expect(rangeFocus(last30, 2, today)).toEqual(ymd(2026, 11, 1));
    expect(rangeFocus(last30, 1, today)).toEqual(today);
    expect(rangeFocus([ymd(2026, 12, 7), today], 2, today)).toEqual(today);
    expect(rangeFocus([], 2, today)).toEqual(today);
  });
});
