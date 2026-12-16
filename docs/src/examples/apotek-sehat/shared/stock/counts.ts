import type { Ymd } from '@wargasipil/san-ui-kit';

// The finished stock counts (Opname) of each warehouse, the newest first,
// made up for the examples. The stock example adds the one that runs today.

export interface StockCount {
  no: string;
  warehouse: string;
  date: Ymd;
  // scope is 'all' (every medicine) or a shelf's name.
  scope: string;
  counted: number;
  differences: number;
  by: string;
}

export const startCounts: StockCount[] = [
  {
    no: 'OP-2612-01',
    warehouse: 'depan',
    date: { year: 2026, month: 12, day: 1 },
    scope: 'all',
    counted: 1280,
    differences: 7,
    by: 'Rina',
  },
  {
    no: 'OP-2611-03',
    warehouse: 'depan',
    date: { year: 2026, month: 11, day: 17 },
    scope: 'Rak A',
    counted: 214,
    differences: 2,
    by: 'Rina',
  },
  {
    no: 'OP-2611-01',
    warehouse: 'depan',
    date: { year: 2026, month: 11, day: 2 },
    scope: 'all',
    counted: 1271,
    differences: 12,
    by: 'Dodi',
  },
  {
    no: 'OP-2611-02',
    warehouse: 'belakang',
    date: { year: 2026, month: 11, day: 9 },
    scope: 'all',
    counted: 398,
    differences: 0,
    by: 'Dodi',
  },
  {
    no: 'OP-2610-04',
    warehouse: 'bekasi',
    date: { year: 2026, month: 10, day: 28 },
    scope: 'all',
    counted: 940,
    differences: 5,
    by: 'Sari',
  },
];
