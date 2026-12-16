import { countChanges } from '@wargasipil/san-ui-kit';
import { describe, expect, it } from 'vitest';
import { startBackups, startBranches } from './examples/apotek-sehat/admin/settings/data';
import {
  addBranch,
  backupDate,
  backupFileName,
  backupTime,
  checkBranch,
  lastBackupSummary,
  makeBackup,
  newestBackup,
  timeOf,
} from './examples/apotek-sehat/admin/settings/records';
import {
  addUnit,
  checkSettings,
  cleanSettings,
  readSection,
  removeUnit,
  sectionGroups,
  sectionIds,
  startSettings,
} from './examples/apotek-sehat/admin/settings/settings';

// The logic of the Shop settings example (docs/src/examples/apotek-sehat/admin/settings):
// the sections, Save's checks, the unit list, the backups and the branches.

const now = '2026-12-14T15:40';

describe('the sections', () => {
  it('are grouped as in the mockup: Shop, Devices, System', () => {
    expect(sectionGroups.map((g) => [g.group, g.ids])).toEqual([
      ['shop', ['general', 'branches', 'units']],
      ['devices', ['printing']],
      ['system', ['backups', 'remote', 'updates']],
    ]);
    expect(sectionGroups.flatMap((g) => g.ids)).toEqual([...sectionIds]);
  });
  it('read ?section= as a known section, else none (the phone list)', () => {
    expect(readSection('backups')).toBe('backups');
    expect(readSection('nope')).toBeNull();
    expect(readSection(null)).toBeNull();
  });
});

describe('saving per page', () => {
  it('counts one change per changed setting', () => {
    expect(countChanges(startSettings, startSettings)).toBe(0);
    const edited = { ...startSettings, lowStock: '15', scanRx: false, units: [...startSettings.units, 'Ampul'] };
    expect(countChanges(edited, startSettings)).toBe(3);
  });
  it('checks only what changed: name, whole numbers in range, a time', () => {
    const s = startSettings;
    expect(checkSettings(s, s)).toEqual({});
    expect(checkSettings({ ...s, appName: '  ' }, s).appName?.key).toBe('sset.err.name');
    expect(checkSettings({ ...s, appName: 'x'.repeat(41) }, s).appName?.key).toBe('sset.err.nameLong');
    expect(checkSettings({ ...s, lowStock: '1.5' }, s).lowStock).toEqual({ key: 'sset.err.range', vars: { min: 0, max: 9999 } });
    expect(checkSettings({ ...s, lowStock: '15' }, s)).toEqual({});
    expect(checkSettings({ ...s, refundDays: '91' }, s).refundDays?.key).toBe('sset.err.range');
    expect(checkSettings({ ...s, refundDays: ' 30 ' }, s)).toEqual({});
    expect(checkSettings({ ...s, backupTime: '24:00' }, s).backupTime?.key).toBe('sset.err.time');
    expect(checkSettings({ ...s, backupTime: '2:00' }, s).backupTime?.key).toBe('sset.err.time');
    expect(checkSettings({ ...s, backupTime: '23:59' }, s)).toEqual({});
  });
  it('stores names and numbers trimmed', () => {
    const clean = cleanSettings({ ...startSettings, appName: ' Apotek Sehat Jaya ', refundDays: ' 014 ', footer: ' Hi ' });
    expect([clean.appName, clean.refundDays, clean.footer]).toEqual(['Apotek Sehat Jaya', '14', 'Hi']);
  });
});

describe('units', () => {
  it('adds a new name, trimmed, and refuses an empty or repeated one', () => {
    expect(addUnit(['Tablet'], '  Ampul  ')).toEqual({ units: ['Tablet', 'Ampul'] });
    expect(addUnit(['Tablet'], ' ').error?.key).toBe('sset.err.unit');
    expect(addUnit(['Tablet'], 'tablet').error).toEqual({ key: 'sset.err.unitTaken', vars: { name: 'Tablet' } });
  });
  it('removes one', () => {
    expect(removeUnit(['Tablet', 'Strip'], 'Tablet')).toEqual(['Strip']);
  });
});

describe('backups', () => {
  it('start as in the mockup, the newest first', () => {
    expect(startBackups.map((b) => backupTime(b.at, 'id'))).toEqual([
      '14 Des 2026 02:00',
      '13 Des 2026 02:00',
      '12 Des 2026 16:31',
    ]);
    expect(backupDate('2026-12-14T02:00', 'en')).toBe('14 Dec 2026');
    expect(newestBackup(startBackups)?.id).toBe('K-0412');
  });
  it('sum up the last one for the phone list: the time when made today', () => {
    const today = lastBackupSummary(startBackups, now);
    expect(today.kind).toBe('today');
    expect(today.kind !== 'never' && timeOf(today.backup.at)).toBe('02:00');
    expect(lastBackupSummary(startBackups, '2026-12-15T08:00').kind).toBe('date');
    expect(lastBackupSummary([], now).kind).toBe('never');
  });
  it('make a manual backup now with the next number', () => {
    expect(makeBackup(startBackups, now, 'Rina')).toEqual({
      id: 'K-0413',
      at: now,
      kind: 'manual',
      by: 'Rina',
      sizeMb: 48,
    });
  });
  it('name the downloaded file after the shop and the time', () => {
    expect(backupFileName('Apotek Sehat', startBackups[0])).toBe('apotek-sehat-2026-12-14-0200.backup');
  });
});

describe('branches', () => {
  it('start with three, the first the main one', () => {
    expect(startBranches.map((b) => b.main)).toEqual([true, false, false]);
  });
  it('need a new name', () => {
    expect(checkBranch({ name: ' ', address: '' }, startBranches).name?.key).toBe('sset.err.branchName');
    expect(checkBranch({ name: 'apotek sehat cimahi', address: '' }, startBranches).name).toEqual({
      key: 'sset.err.branchTaken',
      vars: { name: 'Apotek Sehat Cimahi' },
    });
    expect(checkBranch({ name: 'Apotek Sehat Dago', address: '' }, startBranches)).toEqual({});
  });
  it('add one with the next id, never as the main one', () => {
    const list = addBranch(startBranches, { name: ' Apotek Sehat Dago ', address: ' Jl. Dago 5 ' });
    expect(list.at(-1)).toEqual({ id: 'B-4', name: 'Apotek Sehat Dago', address: 'Jl. Dago 5', main: false });
  });
});
