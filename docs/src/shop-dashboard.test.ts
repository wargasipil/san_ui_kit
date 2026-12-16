import { describe, expect, it } from 'vitest';
import {
  averageOf,
  cashierPages,
  changeOf,
  compactParts,
  dateLine,
  dayPoints,
  greetingOf,
  hourPoints,
  hrefOf,
  marginOf,
  menuHref,
  readPeriod,
  readRole,
  sortTodos,
  weekPoints,
} from './examples/apotek-sehat/reports/dashboard/dashboard';
import {
  cashierMonth,
  cashierNumbers,
  cashierTodos,
  cashierWeek,
  hours,
  ownerNumbers,
  ownerTodos,
  periods,
  week,
} from './examples/apotek-sehat/reports/dashboard/data';

// The logic of the Shop dashboard example (docs/src/examples/apotek-sehat/reports/dashboard):
// the changes and averages on the tiles, the greeting, the order of the
// to-dos, the chart's points, where the links go, and that the made-up
// numbers add up.

const sum = (values: readonly number[]) => values.reduce((a, b) => a + b, 0);

describe('the tiles', () => {
  it('compares with the period before in whole percent', () => {
    const today = ownerNumbers.today;
    expect(changeOf(today.revenue, today.prevRevenue)).toEqual({ percent: 12, trend: 'up' });
    expect(changeOf(today.profit, today.prevProfit)).toEqual({ percent: 8, trend: 'up' });
    expect(changeOf(today.count, today.prevCount)).toEqual({ percent: 4, trend: 'down' });
    expect(changeOf(100, 100.2)).toEqual({ percent: 0, trend: 'flat' });
    expect(changeOf(5, 0)).toEqual({ percent: 0, trend: 'flat' });
  });
  it('gives the margin and the average sale of the mockup', () => {
    expect(marginOf(1_204_000, 4_812_000)).toBe(25);
    expect(averageOf(4_812_000, 52)).toBe(92_500);
    expect(averageOf(2_612_000, 28)).toBe(93_300);
    expect(averageOf(10, 0)).toBe(0);
  });
  it('writes short money with three digits at most', () => {
    expect(compactParts(4_812_000, 'id')).toEqual({ n: '4,81', scale: 'million' });
    expect(compactParts(2_450_000, 'id')).toEqual({ n: '2,45', scale: 'million' });
    expect(compactParts(1_200_000, 'en')).toEqual({ n: '1.2', scale: 'million' });
    expect(compactParts(22_510_000, 'id')).toEqual({ n: '22,5', scale: 'million' });
    expect(compactParts(936_000, 'id')).toEqual({ n: '936', scale: 'thousand' });
    expect(compactParts(500, 'id')).toEqual({ n: '500', scale: 'none' });
  });
});

describe('the greeting and the date', () => {
  it('splits the day the Indonesian way', () => {
    expect([9, 11, 14, 15, 17, 18, 22].map(greetingOf)).toEqual([
      'morning',
      'midday',
      'midday',
      'afternoon',
      'afternoon',
      'evening',
      'evening',
    ]);
  });
  it('writes the fixed day', () => {
    expect(dateLine('id')).toBe('Senin, 14 Des 2026');
    expect(dateLine('id', false)).toBe('Senin, 14 Des');
  });
  it('reads the role and the period from the link', () => {
    expect([readRole('cashier'), readRole('owner'), readRole(null), readRole('boss')]).toEqual([
      'cashier',
      'owner',
      'owner',
      'owner',
    ]);
    expect([readPeriod('week'), readPeriod('year'), readPeriod(null)]).toEqual(['week', 'today', 'today']);
  });
});

describe('the to-dos', () => {
  it('puts the urgent ones first, then soon, info and plain', () => {
    expect(sortTodos(ownerTodos).map((t) => t.id)).toEqual(['expired', 'overdue', 'lowStock', 'waiting', 'rx']);
    expect(sortTodos(cashierTodos).map((t) => t.id)).toEqual(['rxWaiting', 'draft', 'closeCash']);
  });
  it('links each one to the example page where it is handled', () => {
    const href = (id: string) => hrefOf([...ownerTodos, ...cashierTodos].find((t) => t.id === id)!.link);
    expect(href('expired')).toBe('#/frame/apotek-sehat/inventory/stock?page=batches');
    expect(href('overdue')).toBe('#/frame/apotek-sehat/inventory/suppliers?code=PEM-001&tab=bills');
    expect(href('lowStock')).toBe('#/frame/apotek-sehat/inventory/products?');
    expect(href('waiting')).toBe('#/frame/apotek-sehat/purchasing/purchases?');
    expect(href('draft')).toBe('#/frame/apotek-sehat/selling/orders?no=J-2612-0192');
    expect(href('closeCash')).toBe('#/frame/apotek-sehat/finance/cash-bank?');
  });
  it('opens other examples from the menu, and none for a page without one', () => {
    expect(menuHref('pos')).toBe('#/frame/apotek-sehat/selling/pos?');
    expect(menuHref('analytics')).toBe('#/frame/apotek-sehat/reports/analytics?view=daily');
    expect(menuHref('settings')).toBe('#/frame/apotek-sehat/admin/settings?');
    expect(menuHref('nothing')).toBeNull();
    expect(cashierPages).toEqual(['home', 'pos', 'orders', 'prescriptions', 'products', 'customers']);
  });
});

describe('the charts', () => {
  it('labels the 7 days up to today, Monday last', () => {
    const points = weekPoints(week, 'id');
    expect(points.map((p) => p.label)).toEqual(['Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min', 'Sen']);
    expect(points[6]).toEqual({ label: 'Sen', value: 4_812_000, compare: 4_296_000 });
    expect(weekPoints(week, 'en')[6].label).toBe('Mon');
  });
  it('labels the shift hours and the days of the month', () => {
    expect(hourPoints(hours).map((p) => p.label)).toEqual(['08', '09', '10', '11', '12', '13', '14', '15']);
    expect(dayPoints(cashierWeek, 'id').map((p) => p.label)).toEqual(['Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min', 'Sen']);
    const month = dayPoints(cashierMonth, 'id');
    expect([month[0].label, month[13].label, month.length]).toEqual(['1', '14', 14]);
  });
});

describe('the made-up numbers add up', () => {
  it('per cashier makes the shop total of each period', () => {
    for (const p of periods) {
      const n = ownerNumbers[p];
      expect(sum(n.cashiers.map((c) => c.total)), p).toBe(n.revenue);
      expect(sum(n.cashiers.map((c) => c.count)), p).toBe(n.count);
    }
  });
  it('the week chart makes the week tile, and Dewi her own tiles', () => {
    expect(sum(week.map((d) => d.value))).toBe(ownerNumbers.week.revenue);
    expect(sum(week.map((d) => d.compare))).toBe(ownerNumbers.week.prevRevenue);
    expect(week[6].value).toBe(ownerNumbers.today.revenue);
    expect(sum(hours.map((h) => h.value))).toBe(cashierNumbers.today.total);
    expect(sum(cashierWeek)).toBe(cashierNumbers.week.total);
    expect(sum(cashierMonth)).toBe(cashierNumbers.month.total);
    for (const p of periods) expect(ownerNumbers[p].cashiers[0].total, p).toBe(cashierNumbers[p].total);
  });
});
