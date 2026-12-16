import { describe, expect, it } from 'vitest';
import { people } from './examples/apotek-sehat/admin/profile/data';
import {
  agoOf,
  checkPassword,
  initials,
  passwordRules,
  personOf,
  readWarehouse,
  writeWarehouse,
} from './examples/apotek-sehat/admin/profile/profile';

// The logic of the My profile example (docs/src/examples/apotek-sehat/admin/profile): whose
// profile shows, the initials, the password's age and checks, and the
// device-only default warehouse.

const today = { year: 2026, month: 12, day: 14 };

describe('the person', () => {
  it('is the owner by default and a cashier with ?user=dewi', () => {
    expect(personOf(null).role).toBe('owner');
    expect(personOf('Dewi').role).toBe('cashier');
    expect(personOf('nobody')).toBe(people[0]);
  });
  it('shows two initials', () => {
    expect(initials('Rina Kusumadewi')).toBe('RK');
    expect(initials('  sari ')).toBe('S');
    expect(initials('Dewi Ayu Lestari')).toBe('DA');
  });
});

describe('agoOf', () => {
  it.each([
    [{ year: 2026, month: 12, day: 14 }, 'today', 0],
    [{ year: 2026, month: 12, day: 4 }, 'days', 10],
    [{ year: 2026, month: 11, day: 30 }, 'weeks', 2],
    [{ year: 2026, month: 9, day: 10 }, 'months', 3],
  ] as const)('%j is %s', (day, key, n) => {
    expect(agoOf(day, today)).toEqual({ key, n });
  });
});

describe('the new password', () => {
  it('ticks off each rule', () => {
    expect(passwordRules('old', '')).toEqual({ length: false, mix: false, differs: false });
    expect(passwordRules('old', 'sehatsehat')).toEqual({ length: true, mix: false, differs: true });
    expect(passwordRules('sehat2026', 'sehat2026')).toEqual({ length: true, mix: true, differs: false });
    expect(passwordRules('old', 'sehat2026')).toEqual({ length: true, mix: true, differs: true });
  });
  it('needs the current one, every rule and the same repeat', () => {
    expect(checkPassword('', 'short', 'x')).toEqual({
      current: 'prof.pw.err.current',
      next: 'prof.pw.err.rules',
      repeat: 'prof.pw.err.repeat',
    });
    expect(checkPassword('old', 'sehat2026', 'sehat2026')).toEqual({});
  });
});

describe('the default warehouse', () => {
  it('is kept on the device, the shop front without one', () => {
    const store = new Map<string, string>();
    const storage = { getItem: (k: string) => store.get(k) ?? null, setItem: (k: string, v: string) => void store.set(k, v) };
    expect(readWarehouse(storage)).toBe('depan');
    writeWarehouse(storage, 'bekasi');
    expect(readWarehouse(storage)).toBe('bekasi');
    store.set([...store.keys()][0], 'gone');
    expect(readWarehouse(storage)).toBe('depan');
    expect(readWarehouse(undefined)).toBe('depan');
  });
});
