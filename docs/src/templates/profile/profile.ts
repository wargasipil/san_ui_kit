import { people, type Person, warehouses } from './data';

// The logic of the My profile example: whose profile shows, the avatar's
// initials, how long ago the password changed, the new password's checks,
// and the device-only preferences. Plain functions, tested in Node.

// personOf reads ?user= (a first name, any case): that person, else the
// owner (the account menu's Rina).
export function personOf(param: string | null): Person {
  const want = (param ?? '').trim().toLowerCase();
  return people.find((p) => p.name.split(' ')[0].toLowerCase() === want) ?? people[0];
}

// initials are the first letters of the first two words ("RK").
export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join('');
}

type Ymd = { year: number; month: number; day: number };
const dayNo = (d: Ymd) => Date.UTC(d.year, d.month - 1, d.day) / 86_400_000;

// agoOf says how long ago a day was, as a message key and its number: today,
// days (under 2 weeks), weeks (under 2 months), else months.
export function agoOf(day: Ymd, now: Ymd): { key: 'today' | 'days' | 'weeks' | 'months'; n: number } {
  const days = Math.max(0, Math.round(dayNo(now) - dayNo(day)));
  if (days === 0) return { key: 'today', n: 0 };
  if (days < 14) return { key: 'days', n: days };
  if (days < 60) return { key: 'weeks', n: Math.floor(days / 7) };
  return { key: 'months', n: Math.floor(days / 30) };
}

export type PasswordRule = 'length' | 'mix' | 'differs';

// passwordRules are the new password's checks, each passed or not: at least 8
// characters, letters and numbers, and not the current password.
export function passwordRules(current: string, next: string): Record<PasswordRule, boolean> {
  return {
    length: next.length >= 8,
    mix: /[A-Za-z]/.test(next) && /\d/.test(next),
    differs: next !== '' && next !== current,
  };
}

export type PasswordField = 'current' | 'next' | 'repeat';

// checkPassword gives the Change password form's errors by field, as
// message keys: the current one is required, the new one must pass every
// rule, and the repeat must match it.
export function checkPassword(current: string, next: string, repeat: string): Partial<Record<PasswordField, string>> {
  const out: Partial<Record<PasswordField, string>> = {};
  if (current === '') out.current = 'prof.pw.err.current';
  if (!Object.values(passwordRules(current, next)).every(Boolean)) out.next = 'prof.pw.err.rules';
  if (repeat !== next) out.repeat = 'prof.pw.err.repeat';
  return out;
}

export type WarehouseId = (typeof warehouses)[number]['id'];

// The device-only preference, kept in the browser's storage.
const storageKey = 'san-example.profile.warehouse';

export function readWarehouse(storage: Pick<Storage, 'getItem'> | undefined): WarehouseId {
  const v = storage?.getItem(storageKey);
  return warehouses.find((w) => w.id === v)?.id ?? 'depan';
}

export function writeWarehouse(storage: Pick<Storage, 'setItem'> | undefined, id: WarehouseId): void {
  storage?.setItem(storageKey, id);
}
