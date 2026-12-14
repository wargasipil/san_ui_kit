// The made-up data of the Shop settings example: the shop's branches and its
// backups. The page runs on a fixed clock, Monday 14 Dec 2026, 15:40, so the
// example always looks the same; an app reads the real time.

export const now = '2026-12-14T15:40';

export const shopName = 'Apotek Sehat';

export interface Branch {
  id: string;
  name: string;
  address: string;
  main: boolean;
}

export const startBranches: Branch[] = [
  { id: 'B-1', name: 'Apotek Sehat Pusat', address: 'Jl. Melati 12, Bandung', main: true },
  { id: 'B-2', name: 'Apotek Sehat Cimahi', address: 'Jl. Kenanga 4, Cimahi', main: false },
  { id: 'B-3', name: 'Apotek Sehat Lembang', address: 'Jl. Raya Lembang 88, Bandung Barat', main: false },
];

export type BackupKind = 'auto' | 'manual';

export interface Backup {
  id: string;
  // at is the local time it was made, 'YYYY-MM-DDTHH:MM'.
  at: string;
  kind: BackupKind;
  // by is who made a manual backup.
  by?: string;
  sizeMb: number;
}

export const startBackups: Backup[] = [
  { id: 'K-0412', at: '2026-12-14T02:00', kind: 'auto', sizeMb: 48 },
  { id: 'K-0411', at: '2026-12-13T02:00', kind: 'auto', sizeMb: 48 },
  { id: 'K-0410', at: '2026-12-12T16:31', kind: 'manual', by: 'Rina', sizeMb: 47 },
];

// The app's address from outside the shop, and its version.
export const remoteAddress = 'apotek-sehat.remote.example';
export const appVersion = '2.4.1';
