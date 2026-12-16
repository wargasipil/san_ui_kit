import { describe, expect, it } from 'vitest';
import { csvCell, csvName, csvText } from './examples/apotek-sehat/reports/analytics/csv';
import { cashiers, DAYS, products, split, today } from './examples/apotek-sehat/reports/analytics/data';
import { bucketName, buckets, change, compare, covered, totalsOf } from './examples/apotek-sehat/reports/analytics/figures';
import { customPeriod, dayCount, previousOf, quickPeriod, quickRange, shortRange } from './examples/apotek-sehat/reports/analytics/period';
import { productRows, productValue, searchProduct, sortedRows, userRows, userValue } from './examples/apotek-sehat/reports/analytics/rows';

// The logic of the Analytics example (docs/src/examples/apotek-sehat/reports/analytics): the made-up
// days of sales, the periods and the period before, the totals and their
// change (the tiles), days / weeks / months (the chart), the Products and Users
// rows with their sort, and the CSV export.

const ymd = (year: number, month: number, day: number) => ({ year, month, day });
const last14 = quickPeriod('last14', today);

describe('periods', () => {
  it('opens on the last 14 days, 1–14 Dec, and compares with 17–30 Nov', () => {
    expect(last14).toEqual({ quick: 'last14', start: ymd(2026, 12, 1), end: ymd(2026, 12, 14) });
    expect(previousOf(last14)).toEqual({ start: ymd(2026, 11, 17), end: ymd(2026, 11, 30) });
    expect(dayCount(last14)).toBe(14);
  });
  it('works out every quick choice from the fixed day', () => {
    expect(quickRange('today', today)).toEqual([today, today]);
    expect(quickRange('last7', today)[0]).toEqual(ymd(2026, 12, 8));
    expect(quickRange('thisMonth', today)[0]).toEqual(ymd(2026, 12, 1));
    expect(quickRange('lastMonth', today)).toEqual([ymd(2026, 11, 1), ymd(2026, 11, 30)]);
    expect(dayCount({ start: quickRange('last90', today)[0], end: today })).toBe(90);
  });
  it('takes a range of the user in either order', () => {
    expect(customPeriod(ymd(2026, 12, 9), ymd(2026, 12, 2))).toEqual({
      quick: 'custom',
      start: ymd(2026, 12, 2),
      end: ymd(2026, 12, 9),
    });
  });
  it('writes a period short, without the year', () => {
    expect(shortRange(last14, 'id')).toBe('1–14 Des');
    expect(shortRange({ start: ymd(2026, 11, 17), end: ymd(2026, 12, 14) }, 'en')).toBe('17 Nov – 14 Dec');
    expect(shortRange({ start: today, end: today }, 'id')).toBe('14 Des');
  });
});

describe('the made-up data and the tiles', () => {
  it('shows the numbers of the design for 1–14 Dec', () => {
    const { now, before } = compare(last14);
    expect([now.sales, now.cost, now.profit]).toEqual([59_400_000, 44_500_000, 14_900_000]);
    expect(Math.round(now.perDay / 10_000) * 10_000).toBe(4_240_000);
    expect(before).not.toBeNull();
    expect(change(now.sales, before!.sales)).toBe(9);
    expect(change(now.cost, before!.cost)).toBe(7);
    expect(change(now.profit, before!.profit)).toBe(15);
  });
  it('has no change when the data does not reach the period before', () => {
    const p = quickPeriod('last90', today);
    expect(covered(previousOf(p))).toBe(true);
    const old = { start: ymd(2026, 6, 1), end: ymd(2026, 6, 30) };
    expect(covered(old)).toBe(false);
    expect(change(10, null)).toBeNull();
  });
  it('keeps every day whole: the cashiers add up to the medicines', () => {
    for (let d = 0; d < DAYS; d++) {
      const sales = products.reduce((a, p) => a + p.value[d], 0);
      expect(cashiers.reduce((a, c) => a + c.sales[d], 0)).toBe(sales);
      for (const p of products) expect(p.value[d] >= 0 && p.cost[d] >= 0 && p.qty[d] >= 0).toBe(true);
    }
  });
  it('splits a total into whole shares that add up', () => {
    expect(split(10, [1, 1, 1])).toEqual([3, 3, 4]);
    expect(split(10, [1, 1, 0])).toEqual([5, 5, 0]);
  });
});

describe('days, weeks and months', () => {
  it('gives a bar per day, the 14 days adding up to the total', () => {
    const days = buckets(last14, 'day');
    expect(days).toHaveLength(14);
    expect(days.reduce((a, b) => a + b.sales, 0)).toBe(59_400_000);
  });
  it('cuts weeks (from Monday) and months to the period', () => {
    const weeks = buckets(last14, 'week');
    expect(weeks.map((w) => bucketName(w, 'week', 'id'))).toEqual(['1–6 Des', '7–13 Des', '14 Des']);
    const months = buckets(quickPeriod('last90', today), 'month');
    expect(months.map((m) => bucketName(m, 'month', 'id'))).toEqual([
      'September 2026',
      'Oktober 2026',
      'November 2026',
      'Desember 2026',
    ]);
    expect(months.reduce((a, m) => a + m.sales, 0)).toBe(totalsOf(quickPeriod('last90', today)).sales);
  });
});

describe('the Products and Users rows', () => {
  const rows = sortedRows(productRows(last14), { key: 'value', desc: true }, productValue);
  it('starts with the four medicines of the design, by value', () => {
    const top = rows.slice(0, 4).map((r) => [r.name, r.qty, r.value, r.profit, Math.round(r.margin * 100), r.stock, r.state]);
    expect(top).toEqual([
      ['Omeprazole 20 mg', 86, 8_256_000, 1_290_000, 16, 12, 'low'],
      ['Paracetamol 500 mg', 612, 4_284_000, 1_071_000, 25, 1140, 'ok'],
      ['Amoxicillin 500 mg', 240, 3_120_000, 936_000, 30, 238, 'ok'],
      ['Povidone iodine 30 ml', 22, 616_000, 154_000, 25, 6, 'expired'],
    ]);
    expect(rows.slice(0, 4).map((r) => r.last?.day)).toEqual([13, 14, 14, 2]);
    expect(rows.length).toBeGreaterThan(20);
  });
  it('adds up to the period total', () => {
    expect(rows.reduce((a, r) => a + r.value, 0)).toBe(59_400_000);
  });
  it('sorts by any column and searches by name or code', () => {
    const byName = sortedRows(rows, { key: 'name', desc: false }, productValue);
    // Names sort naturally, as the table does: '... 125 mg' before '... 500 mg'.
    const natural = (a: string, b: string) => a.localeCompare(b, undefined, { numeric: true, sensitivity: 'base' });
    for (let i = 1; i < byName.length; i++) expect(natural(byName[i - 1].name, byName[i].name)).toBeLessThanOrEqual(0);
    const byStock = sortedRows(rows, { key: 'stock', desc: false }, productValue);
    expect(byStock[0].state).toBe('expired');
    expect(rows.filter((r) => searchProduct(r, 'omep')).map((r) => r.sku)).toEqual(['OMP-020']);
  });
  it('lists the four cashiers; the late shift sold just now, Bayu and Sari are off on Mondays', () => {
    const users = sortedRows(userRows(last14), { key: 'sales', desc: true }, userValue);
    expect(users.map((u) => u.name)).toEqual(['Dewi', 'Rudi', 'Bayu', 'Sari']);
    expect(users.reduce((a, u) => a + u.sales, 0)).toBe(59_400_000);
    const last = Object.fromEntries(users.map((u) => [u.name, `${u.last?.date.day} ${u.last?.time}`]));
    expect(last).toEqual({ Dewi: '14 14:58', Rudi: '14 15:38', Bayu: '13 21:10', Sari: '12 20:45' });
    expect(users.find((u) => u.name === 'Sari')?.user).toBe('U-04');
    for (const u of users) expect(u.avg).toBe(Math.round(u.sales / u.tx));
  });
});

describe('CSV', () => {
  it('quotes only what needs it', () => {
    expect(csvCell('Omeprazole 20 mg')).toBe('Omeprazole 20 mg');
    expect(csvCell('a, b')).toBe('"a, b"');
    expect(csvCell('say "hi"')).toBe('"say ""hi"""');
    expect(csvCell(null)).toBe('');
  });
  it('writes a header and a line per row', () => {
    expect(csvText(['Obat', 'Nilai'], [['Omeprazole 20 mg', 8256000]])).toBe('Obat,Nilai\r\nOmeprazole 20 mg,8256000\r\n');
    expect(csvName(['analitik', 'Produk', '2026-12-01', '2026-12-14'])).toBe('analitik-produk-2026-12-01-2026-12-14.csv');
  });
});
