import { describe, expect, it } from 'vitest';
import { sortWarnings, splitWarnings, topSeverity, type WarningItem } from './warnings';

// The order of the warnings and what the folded bar shows (guidelines
// section 5, "Detail pages", rule 6).

const w = (id: string, severity: WarningItem['severity']): WarningItem => ({ id, severity, text: id });
const ids = (items: readonly WarningItem[]) => items.map((x) => x.id);

describe('sortWarnings', () => {
  it('puts urgent warnings first and keeps the given order inside a severity', () => {
    const items = [w('s1', 'soon'), w('u1', 'urgent'), w('s2', 'soon'), w('u2', 'urgent')];
    expect(ids(sortWarnings(items))).toEqual(['u1', 'u2', 's1', 's2']);
  });
  it('does not change the list it is given', () => {
    const items = [w('s1', 'soon'), w('u1', 'urgent')];
    sortWarnings(items);
    expect(ids(items)).toEqual(['s1', 'u1']);
  });
});

describe('topSeverity', () => {
  it('is urgent when any warning is urgent, soon when all are soon, null without warnings', () => {
    expect(topSeverity([w('s1', 'soon'), w('u1', 'urgent')])).toBe('urgent');
    expect(topSeverity([w('s1', 'soon')])).toBe('soon');
    expect(topSeverity([])).toBeNull();
  });
});

describe('splitWarnings', () => {
  const items = [w('s1', 'soon'), w('u1', 'urgent'), w('s2', 'soon')];

  it('folded, shows the most urgent one and counts the rest for "+N more"', () => {
    const { shown, hidden } = splitWarnings(items, false);
    expect(ids(shown)).toEqual(['u1']);
    expect(hidden).toBe(2);
  });
  it('open, shows every warning, most urgent first', () => {
    const { shown, hidden } = splitWarnings(items, true);
    expect(ids(shown)).toEqual(['u1', 's1', 's2']);
    expect(hidden).toBe(0);
  });
  it('folded with folded=2 shows two', () => {
    expect(splitWarnings(items, false, 2)).toMatchObject({ hidden: 1 });
  });
  it('one warning has nothing to fold', () => {
    expect(splitWarnings([w('u1', 'urgent')], false)).toMatchObject({ hidden: 0 });
  });
  it('folded below 1 still shows one', () => {
    expect(ids(splitWarnings(items, false, 0).shown)).toEqual(['u1']);
  });
});
