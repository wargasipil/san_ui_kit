import type { Ymd } from '@wargasipil/san-ui-kit';

// Fake data of the shop's staff accounts: who they are, their role and
// branch, the devices they are signed in on. Their activity is made by
// activity.ts. An app loads all of it from its server. Every name, email,
// device and place here is made up.

export type Role = 'owner' | 'admin' | 'pharmacist' | 'cashier';
// roles in the order of the access matrix's columns.
export const roles: readonly Role[] = ['owner', 'admin', 'pharmacist', 'cashier'];

export type Branch = 'all' | 'melati' | 'kenanga';
export const branches: readonly Branch[] = ['all', 'melati', 'kenanga'];

export type UserStatus = 'active' | 'inactive';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  branch: Branch;
  status: UserStatus;
  // online: signed in and using the app right now ("Aktif sekarang").
  online: boolean;
  // lastSignIn is the local time of the last sign-in, "2026-12-13T09:41";
  // null for an invited user who has not signed in yet.
  lastSignIn: string | null;
  // passwordChanged is the day the password was last set; null while an
  // invitation is still open.
  passwordChanged: Ymd | null;
  added: Ymd;
  // addedBy is who made the account; null for the owner (made with the shop).
  addedBy: string | null;
}

export type DeviceKind = 'desktop' | 'phone' | 'tablet';

// Session is one device a user is signed in on.
export interface Session {
  id: string;
  user: string;
  kind: DeviceKind;
  // device is the name the shop gave the device or the app read from it.
  device: string;
  place: string;
  // seen is the local time the device was last used.
  seen: string;
  // current marks the device this page is open on (it cannot sign itself out).
  current?: boolean;
}

// The example's clock: Sunday 13 December 2026, 15:10.
export const today: Ymd = { year: 2026, month: 12, day: 13 };
export const now = '2026-12-13T15:10';

const day = (year: number, month: number, d: number): Ymd => ({ year, month, day: d });

export const startUsers: User[] = [
  {
    id: 'U-01',
    name: 'Rina Kusumadewi',
    email: 'rina@apoteksehat.example',
    role: 'owner',
    branch: 'all',
    status: 'active',
    online: true,
    lastSignIn: '2026-12-13T07:58',
    passwordChanged: day(2026, 11, 2),
    added: day(2024, 3, 4),
    addedBy: null,
  },
  {
    id: 'U-02',
    name: 'Tika Maharani',
    email: 'tika@apoteksehat.example',
    role: 'cashier',
    branch: 'melati',
    status: 'active',
    online: false,
    lastSignIn: '2026-12-13T09:41',
    passwordChanged: day(2026, 9, 15),
    added: day(2025, 2, 10),
    addedBy: 'Rina',
  },
  {
    id: 'U-03',
    name: 'Galih Saputro',
    email: 'galih@apoteksehat.example',
    role: 'cashier',
    branch: 'melati',
    status: 'active',
    online: false,
    lastSignIn: '2026-12-12T14:02',
    passwordChanged: day(2026, 10, 20),
    added: day(2025, 8, 1),
    addedBy: 'Rina',
  },
  {
    id: 'U-04',
    name: 'apt. Sari Wijayanti',
    email: 'sari@apoteksehat.example',
    role: 'pharmacist',
    branch: 'kenanga',
    status: 'active',
    online: false,
    lastSignIn: '2026-12-13T08:10',
    passwordChanged: day(2026, 12, 1),
    added: day(2024, 6, 17),
    addedBy: 'Rina',
  },
  {
    id: 'U-05',
    name: 'Yudha Permana',
    email: 'yudha@apoteksehat.example',
    role: 'admin',
    branch: 'all',
    status: 'inactive',
    online: false,
    lastSignIn: '2026-10-02T16:45',
    passwordChanged: day(2026, 6, 10),
    added: day(2024, 5, 6),
    addedBy: 'Rina',
  },
];

export const startSessions: Session[] = [
  { id: 'S-1', user: 'U-01', kind: 'desktop', device: 'Laptop kantor', place: 'Cabang Melati, Bogor', seen: now, current: true },
  { id: 'S-2', user: 'U-01', kind: 'phone', device: 'Ponsel Rina', place: 'Bogor', seen: '2026-12-13T06:40' },
  { id: 'S-3', user: 'U-02', kind: 'desktop', device: 'Komputer kasir 1', place: 'Cabang Melati, Bogor', seen: '2026-12-13T15:04' },
  { id: 'S-4', user: 'U-02', kind: 'phone', device: 'Ponsel Tika', place: 'Bogor', seen: '2026-12-12T20:15' },
  { id: 'S-5', user: 'U-03', kind: 'desktop', device: 'Komputer kasir 2', place: 'Cabang Melati, Bogor', seen: '2026-12-12T21:02' },
  { id: 'S-6', user: 'U-04', kind: 'tablet', device: 'Tablet apotek', place: 'Cabang Kenanga, Bogor', seen: '2026-12-13T14:55' },
];
