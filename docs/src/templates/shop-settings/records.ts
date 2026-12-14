import type { Lang } from '@wargasipil/san-ui-kit';
import type { Backup, Branch } from './data';
import type { FieldError } from './settings';

// The backups and branches of the Shop settings example: how a backup's time
// reads, the phone's summary of the last one, a new backup, its file name,
// and the Add branch checks. Plain functions, tested in Node.

const parts = (at: string) => {
  const [date, time] = at.split('T');
  const [year, month, day] = date.split('-').map(Number);
  return { year, month, day, date, time };
};

// backupDate is "14 Des 2026" / "14 Dec 2026".
export function backupDate(at: string, lang: Lang): string {
  const p = parts(at);
  return new Intl.DateTimeFormat(lang === 'id' ? 'id-ID' : 'en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(Date.UTC(p.year, p.month - 1, p.day));
}

// backupTime is the date and the time with a colon ("14 Des 2026 02:00").
export const backupTime = (at: string, lang: Lang) => `${backupDate(at, lang)} ${parts(at).time}`;

// newestBackup is the latest backup, undefined without any.
export function newestBackup(list: readonly Backup[]): Backup | undefined {
  return [...list].sort((a, b) => b.at.localeCompare(a.at))[0];
}

// lastBackupSummary says how the phone list shows the Backups section's value:
// 'today' (the time alone) for a backup made today, 'date' for an older one,
// 'never' without any.
export function lastBackupSummary(
  list: readonly Backup[],
  now: string,
): { kind: 'never' } | { kind: 'today' | 'date'; backup: Backup } {
  const last = newestBackup(list);
  if (!last) return { kind: 'never' };
  return { kind: parts(last.at).date === parts(now).date ? 'today' : 'date', backup: last };
}

// timeOf is the time of day of a backup ("02:00").
export const timeOf = (at: string) => parts(at).time;

// makeBackup is a manual backup made now by `by`, with the next number.
export function makeBackup(list: readonly Backup[], now: string, by: string): Backup {
  const top = Math.max(0, ...list.map((b) => Number(b.id.replace(/\D/g, '')) || 0));
  const size = newestBackup(list)?.sizeMb ?? 48;
  return { id: `K-${String(top + 1).padStart(4, '0')}`, at: now, kind: 'manual', by, sizeMb: size };
}

// backupFileName is the downloaded file's name ("apotek-sehat-2026-12-14-0200.backup").
export function backupFileName(shop: string, b: Backup): string {
  const slug = shop.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return `${slug}-${b.at.replace('T', '-').replace(':', '')}.backup`;
}

export interface NewBranch {
  name: string;
  address: string;
}

// checkBranch: a name, not used by another branch (in any case).
export function checkBranch(form: NewBranch, list: readonly Branch[]): { name?: FieldError } {
  const name = form.name.trim();
  if (name === '') return { name: { key: 'sset.err.branchName' } };
  const same = list.find((b) => b.name.toLowerCase() === name.toLowerCase());
  if (same) return { name: { key: 'sset.err.branchTaken', vars: { name: same.name } } };
  return {};
}

// addBranch adds the branch with the next id; it never becomes the main one.
export function addBranch(list: readonly Branch[], form: NewBranch): Branch[] {
  const top = Math.max(0, ...list.map((b) => Number(b.id.replace(/\D/g, '')) || 0));
  return [...list, { id: `B-${top + 1}`, name: form.name.trim(), address: form.address.trim(), main: false }];
}
