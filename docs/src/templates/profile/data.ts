// The made-up data of the My profile example: the signed-in people (the
// owner, and a cashier for ?user=dewi), the shop's warehouses, and the
// devices signed in. The page runs on a fixed clock, Monday 14 Dec 2026,
// 15:40; an app reads the real time.

export const today = { year: 2026, month: 12, day: 14 };

export type Role = 'owner' | 'cashier';

export interface Person {
  id: string;
  name: string;
  email: string;
  role: Role;
  // passwordChanged is the day the password last changed.
  passwordChanged: { year: number; month: number; day: number };
  // devices is the number of devices signed in, this one included.
  devices: number;
}

export const people: Person[] = [
  {
    id: 'U-01',
    name: 'Rina Kusumadewi',
    email: 'rina@apoteksehat.example',
    role: 'owner',
    passwordChanged: { year: 2026, month: 9, day: 10 },
    devices: 2,
  },
  {
    id: 'U-02',
    name: 'Dewi Lestari',
    email: 'dewi@apoteksehat.example',
    role: 'cashier',
    passwordChanged: { year: 2026, month: 11, day: 30 },
    devices: 1,
  },
];

// The warehouses one can work from (as in the Warehouses example).
export const warehouses = [
  { id: 'depan', name: 'Gudang depan' },
  { id: 'belakang', name: 'Gudang belakang' },
  { id: 'bekasi', name: 'Gudang Bekasi' },
] as const;
