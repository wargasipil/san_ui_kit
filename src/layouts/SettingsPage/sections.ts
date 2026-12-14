import type { ReactNode } from 'react';

// The logic of SettingsPage: the section groups as the menu and the phone's
// list show them, which section is on show, and the count of unsaved
// changes the unsaved bar shows. Plain functions, tested in Node.

// SettingsSection is one section of the settings: an entry of the menu
// (desktop) and of the list (phones).
export interface SettingsSection {
  value: string;
  label: ReactNode;
  // icon is a flat Lucide icon (16 px, inherits the colour).
  icon?: ReactNode;
  // summary is the section's current value, shown muted at the end of the
  // phone's list row ("Apotek Sehat", "3", "v2.4.1"); none when left out.
  summary?: ReactNode;
}

// SettingsSectionGroup is a group of sections under a small uppercase
// heading (TOKO, PERANGKAT, SISTEM); a group without a label has no heading.
export interface SettingsSectionGroup {
  label?: ReactNode;
  items: readonly SettingsSection[];
}

// settingsGroups drops empty groups and sections whose value repeats an
// earlier one (the first wins), so the menu and the list never show a
// heading over nothing or two entries that open the same section.
export function settingsGroups(groups: readonly SettingsSectionGroup[]): SettingsSectionGroup[] {
  const seen = new Set<string>();
  const out: SettingsSectionGroup[] = [];
  for (const g of groups) {
    const items = g.items.filter((s) => {
      if (seen.has(s.value)) return false;
      seen.add(s.value);
      return true;
    });
    if (items.length > 0) out.push({ ...g, items });
  }
  return out;
}

// flatSettingsSections lists every section in menu order.
export function flatSettingsSections(groups: readonly SettingsSectionGroup[]): SettingsSection[] {
  return settingsGroups(groups).flatMap((g) => g.items);
}

// resolveSettingsSection is the section on show from `md` on: `value` when
// it names a section, else the first one (a null value means "the list" on
// phones; desktop has no list, so it shows the first section). Undefined
// only without any section.
export function resolveSettingsSection(
  groups: readonly SettingsSectionGroup[],
  value: string | null | undefined,
): SettingsSection | undefined {
  const all = flatSettingsSections(groups);
  return all.find((s) => s.value === value) ?? all[0];
}

// openSettingsSection is the phone's state for `value`: the section when it
// names one, else null (the list).
export function openSettingsSection(
  groups: readonly SettingsSectionGroup[],
  value: string | null | undefined,
): SettingsSection | null {
  return flatSettingsSections(groups).find((s) => s.value === value) ?? null;
}

// sameValue compares two setting values: plain values by identity (NaN
// equals NaN), arrays and plain objects by their contents.
export function sameValue(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (Array.isArray(a) && Array.isArray(b)) return a.length === b.length && a.every((x, i) => sameValue(x, b[i]));
  if (isPlain(a) && isPlain(b)) {
    const ka = Object.keys(a);
    const kb = Object.keys(b);
    return ka.length === kb.length && ka.every((k) => Object.hasOwn(b, k) && sameValue(a[k], b[k]));
  }
  return false;
}

function isPlain(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && Object.getPrototypeOf(v) === Object.prototype;
}

// countChanges is the number of settings in `current` that differ from
// `saved`, for the unsaved bar ("2 unsaved changes"): one per changed key,
// however much inside it changed. `keys` limits the count to some settings
// (a section's own); a key only one side has counts as changed.
export function countChanges<T extends object>(current: T, saved: T, keys?: readonly (keyof T)[]): number {
  const all = keys ?? ([...new Set([...Object.keys(current), ...Object.keys(saved)])] as (keyof T)[]);
  return all.filter((k) => !sameValue(current[k], saved[k])).length;
}
