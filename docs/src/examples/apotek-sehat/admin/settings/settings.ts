import { countChanges } from '@wargasipil/san-ui-kit';

// The shop's settings as the page edits them, their sections, and the checks
// Save runs. Number fields keep the text typed, so a half-typed value can show
// its error instead of turning into 0. Plain functions, tested in Node.

export type ShopKind = 'pharmacy' | 'shop';
export type Paper = '58' | '80';
export type Printer = 'usb' | 'bluetooth' | 'none';

export interface ShopSettings {
  appName: string;
  kind: ShopKind;
  lowStock: string;
  refundDays: string;
  scanRx: boolean;
  units: string[];
  printer: Printer;
  paper: Paper;
  footer: string;
  autoPrint: boolean;
  autoBackup: boolean;
  backupTime: string;
  remote: boolean;
  autoUpdate: boolean;
}

export const startSettings: ShopSettings = {
  appName: 'Apotek Sehat',
  kind: 'pharmacy',
  lowStock: '10',
  refundDays: '7',
  scanRx: true,
  units: ['Tablet', 'Kapsul', 'Strip', 'Box', 'Botol', 'Tube', 'Sachet'],
  printer: 'usb',
  paper: '58',
  footer: '',
  autoPrint: true,
  autoBackup: true,
  backupTime: '02:00',
  remote: true,
  autoUpdate: true,
};

// The sections in menu order (groups: Shop, Devices, System).
export const sectionIds = ['general', 'branches', 'units', 'printing', 'backups', 'remote', 'updates'] as const;
export type SectionId = (typeof sectionIds)[number];

export const sectionGroups: readonly { group: 'shop' | 'devices' | 'system'; ids: readonly SectionId[] }[] = [
  { group: 'shop', ids: ['general', 'branches', 'units'] },
  { group: 'devices', ids: ['printing'] },
  { group: 'system', ids: ['backups', 'remote', 'updates'] },
];

// readSection reads ?section=: a known section, else null (phones show the
// list, desktop the first section).
export function readSection(value: string | null): SectionId | null {
  return sectionIds.find((s) => s === value) ?? null;
}

export type SettingKey = keyof ShopSettings;

// FieldError is a message key of the example with its values.
export interface FieldError {
  key: string;
  vars?: Record<string, string | number>;
}

export type SettingErrors = Partial<Record<SettingKey, FieldError>>;

const whole = (s: string) => (/^\d+$/.test(s.trim()) ? Number(s.trim()) : Number.NaN);

// checkSettings runs Save's checks: a name, whole numbers in range and a time
// of day. Only settings that changed are checked, so an old odd value never
// blocks saving something else.
export function checkSettings(s: ShopSettings, saved: ShopSettings): SettingErrors {
  const out: SettingErrors = {};
  const changed = (k: SettingKey) => countChanges(s, saved, [k]) > 0;
  if (changed('appName')) {
    if (s.appName.trim() === '') out.appName = { key: 'sset.err.name' };
    else if (s.appName.trim().length > 40) out.appName = { key: 'sset.err.nameLong', vars: { n: 40 } };
  }
  if (changed('lowStock')) {
    const n = whole(s.lowStock);
    if (!(n >= 0 && n <= 9999)) out.lowStock = { key: 'sset.err.range', vars: { min: 0, max: 9999 } };
  }
  if (changed('refundDays')) {
    const n = whole(s.refundDays);
    if (!(n >= 0 && n <= 90)) out.refundDays = { key: 'sset.err.range', vars: { min: 0, max: 90 } };
  }
  if (changed('backupTime') && !/^([01]\d|2[0-3]):[0-5]\d$/.test(s.backupTime)) out.backupTime = { key: 'sset.err.time' };
  return out;
}

// cleanSettings is what Save stores: names and numbers trimmed.
export function cleanSettings(s: ShopSettings): ShopSettings {
  return {
    ...s,
    appName: s.appName.trim(),
    lowStock: String(whole(s.lowStock)),
    refundDays: String(whole(s.refundDays)),
    footer: s.footer.trim(),
  };
}

// addUnit adds a unit name to the list: trimmed, not empty, not there yet
// (in any case). The error is a message key.
export function addUnit(units: readonly string[], name: string): { units: string[]; error?: FieldError } {
  const n = name.trim().replace(/\s+/g, ' ');
  if (n === '') return { units: [...units], error: { key: 'sset.err.unit' } };
  const same = units.find((u) => u.toLowerCase() === n.toLowerCase());
  if (same) return { units: [...units], error: { key: 'sset.err.unitTaken', vars: { name: same } } };
  return { units: [...units, n] };
}

export const removeUnit = (units: readonly string[], name: string) => units.filter((u) => u !== name);
