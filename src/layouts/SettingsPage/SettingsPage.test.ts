import { describe, expect, it } from 'vitest';
import {
  countChanges,
  flatSettingsSections,
  openSettingsSection,
  resolveSettingsSection,
  sameValue,
  type SettingsSectionGroup,
  settingsGroups,
} from './sections';

// The logic of SettingsPage: the grouped sections, the section on show
// (desktop) or open (phones), and the count of unsaved changes.

const groups: SettingsSectionGroup[] = [
  { label: 'Shop', items: [{ value: 'general', label: 'General' }, { value: 'branches', label: 'Branches' }] },
  { label: 'Devices', items: [{ value: 'printing', label: 'Printing' }] },
  { label: 'System', items: [{ value: 'backups', label: 'Backups' }] },
];

describe('settingsGroups and flatSettingsSections', () => {
  it('keep the groups and their order', () => {
    expect(settingsGroups(groups).map((g) => g.label)).toEqual(['Shop', 'Devices', 'System']);
    expect(flatSettingsSections(groups).map((s) => s.value)).toEqual(['general', 'branches', 'printing', 'backups']);
  });
  it('drop an empty group (a role that cannot open any of its sections), heading and all', () => {
    const cashier = [groups[0], { label: 'System', items: [] }];
    expect(settingsGroups(cashier).map((g) => g.label)).toEqual(['Shop']);
  });
  it('keep only the first section of a repeated value', () => {
    const twice = [...groups, { label: 'More', items: [{ value: 'general', label: 'General again' }] }];
    expect(settingsGroups(twice).map((g) => g.label)).toEqual(['Shop', 'Devices', 'System']);
    expect(flatSettingsSections(twice).filter((s) => s.value === 'general')).toHaveLength(1);
  });
});

describe('resolveSettingsSection and openSettingsSection', () => {
  it('show the asked section', () => {
    expect(resolveSettingsSection(groups, 'printing')?.value).toBe('printing');
    expect(openSettingsSection(groups, 'printing')?.value).toBe('printing');
  });
  it('show the first section on desktop and the list on phones without a known value', () => {
    for (const v of [null, undefined, 'nope']) {
      expect(resolveSettingsSection(groups, v)?.value).toBe('general');
      expect(openSettingsSection(groups, v)).toBeNull();
    }
  });
  it('have nothing to show without sections', () => {
    expect(resolveSettingsSection([], 'general')).toBeUndefined();
    expect(openSettingsSection([], 'general')).toBeNull();
  });
});

describe('sameValue', () => {
  it('compares plain values by identity, NaN equal to NaN', () => {
    expect(sameValue(1, 1)).toBe(true);
    expect(sameValue('a', 'b')).toBe(false);
    expect(sameValue(Number.NaN, Number.NaN)).toBe(true);
    expect(sameValue(0, '0')).toBe(false);
  });
  it('compares arrays and plain objects by their contents', () => {
    expect(sameValue(['a', { b: 1 }], ['a', { b: 1 }])).toBe(true);
    expect(sameValue(['a'], ['a', 'b'])).toBe(false);
    expect(sameValue({ a: 1, b: [2] }, { b: [2], a: 1 })).toBe(true);
    expect(sameValue({ a: 1 }, { a: 1, b: undefined })).toBe(false);
  });
  it('compares other objects by identity', () => {
    expect(sameValue(new Date(0), new Date(0))).toBe(false);
  });
});

describe('countChanges', () => {
  const saved = { name: 'Apotek Sehat', scan: true, units: ['Tablet', 'Strip'], tax: 11 };
  it('is 0 when nothing changed', () => {
    expect(countChanges({ ...saved, units: ['Tablet', 'Strip'] }, saved)).toBe(0);
  });
  it('counts one per changed setting, however much inside it changed', () => {
    expect(countChanges({ ...saved, name: 'Apotek Sehat 2', units: ['Box'] }, saved)).toBe(2);
  });
  it('counts only the given keys', () => {
    const current = { ...saved, name: 'X', tax: 12 };
    expect(countChanges(current, saved, ['name'])).toBe(1);
    expect(countChanges(current, saved, ['scan', 'units'])).toBe(0);
  });
  it('counts a key only one side has as changed', () => {
    const current: Record<string, unknown> = { ...saved, extra: 1 };
    expect(countChanges(current, saved as Record<string, unknown>)).toBe(1);
  });
});
