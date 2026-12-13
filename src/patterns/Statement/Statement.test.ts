import { describe, expect, it } from 'vitest';
import { balanceSheet, profitLoss } from '../../../fixtures/statements';
import type { Texts } from '../../i18n/context';
import { kitDictionaries, type Lang, translate } from '../../i18n/translate';
import { changeOf, checkBalance, compareLine, formatAmount, formatChange } from './format';
import { headerMenuEntries, periodButtonText } from './header';
import { flattenRows, groupIds, statementValues, sumAmounts, toggleFold } from './model';
import { longRange, periodLabel, periodLine, periodOf, previousPeriod } from './period';
import { pageCounter, printCss } from './print';
import { columnName, statementSheet } from './sheet';
import { phoneStyles } from './styles/phone';
import { statementStyles } from './styles/statement';
import { type StatementTextName, statementTexts } from './texts';

// The logic of Statement (guidelines section 5, "Financial statements"):
// brackets, sums, the balance check, the change column, folding, the period
// kinds, the header's menu (owner-only reopen), the Excel rows and printing.

const textsOf = (lang: Lang): Texts<StatementTextName> => ({
  lang,
  text: (name, vars) => translate(kitDictionaries, lang, statementTexts[name], vars),
  count: (name, _n, vars) => translate(kitDictionaries, lang, statementTexts[name], vars),
});

describe('formatAmount (rule 1)', () => {
  it.each([
    [1032400000, 'id', '1.032.400.000'],
    [1032400000, 'en', '1,032,400,000'],
    [-12300000, 'id', '(12.300.000)'],
    [-12300000, 'en', '(12,300,000)'],
    [0, 'id', '0'],
    [-0.2, 'id', '0'],
    [null, 'id', '–'],
  ] as const)('%s in %s is %s', (n, lang, want) => {
    expect(formatAmount(n, lang)).toBe(want);
  });
  it('shows decimals when asked', () => {
    expect(formatAmount(-1234.5, 'id', 2)).toBe('(1.234,50)');
  });
});

describe('sums of subtotals and totals', () => {
  const v = statementValues(profitLoss);
  it.each([
    ['revenue', [1020100000, 911700000]],
    ['netRevenue', [1020100000, 911700000]],
    ['gross', [255025000, 222280000]],
    ['totalExpenses', [-157600000, -143800000]],
    ['operating', [97425000, 78480000]],
    ['beforeTax', [97545000, 78520000]],
    ['net', [92383000, 73911000]],
  ])('%s', (id, want) => {
    expect(v.get(id)).toEqual(want);
  });
  it('keeps a column of nothing but empty amounts empty', () => {
    expect(sumAmounts([[1, null], [2, null]], 2)).toEqual([3, null]);
  });
  it('refuses a sum that names a missing row or itself', () => {
    expect(() => statementValues({ columns: [{ id: 'a', label: 'a' }], rows: [{ kind: 'total', id: 't', label: 't', sum: ['x'] }] })).toThrow(/no row/);
    expect(() => statementValues({ columns: [{ id: 'a', label: 'a' }], rows: [{ kind: 'total', id: 't', label: 't', sum: ['t'] }] })).toThrow(/itself/);
  });
});

describe('the balance check (rule 3)', () => {
  const v = statementValues(balanceSheet);
  it('the example balance sheet balances in both columns', () => {
    expect(v.get('totalAssets')).toEqual([545300000, 491200000]);
    expect(v.get('totalLe')).toEqual([545300000, 491200000]);
    expect(checkBalance(v.get('totalAssets')!, v.get('totalLe')!).balanced).toBe(true);
  });
  it('gives the difference per column when it does not', () => {
    const c = checkBalance([100, 200], [100, 150]);
    expect(c).toEqual({ balanced: false, differences: [0, 50] });
  });
  it('counts amounts within half a unit as equal', () => {
    expect(checkBalance([100.3], [100]).balanced).toBe(true);
  });
});

describe('the change column (rule 2)', () => {
  it.each([
    [1032400000, 921800000, 'up', '12%'],
    [-96000000, -84000000, 'down', '14%'],
    [-36000000, -36000000, 'flat', '0%'],
    [120000, 40000, 'up', '200%'],
  ] as const)('%s against %s goes %s %s', (cur, prev, dir, text) => {
    const c = changeOf(cur, prev)!;
    expect(c.direction).toBe(dir);
    expect(formatChange(c, 'id')).toBe(text);
  });
  it('has no change without a previous amount, or from zero', () => {
    expect(changeOf(5, null)).toBeNull();
    expect(changeOf(5, 0)).toBeNull();
  });
});

describe('folding groups', () => {
  it('a folded group hides its accounts and keeps its sum on the heading', () => {
    const open = flattenRows(profitLoss).map((r) => r.row.id);
    const folded = flattenRows(profitLoss, new Set(['expenses']));
    expect(open).toContain('wages');
    expect(folded.map((r) => r.row.id)).not.toContain('wages');
    expect(folded.map((r) => r.row.id)).not.toContain('totalExpenses');
    expect(folded.find((r) => r.row.id === 'expenses')).toMatchObject({ folded: true, values: [-157600000, -143800000] });
  });
  it('toggleFold folds and opens again; groupIds finds every group', () => {
    const once = toggleFold(new Set(), 'revenue');
    expect([...once]).toEqual(['revenue']);
    expect([...toggleFold(once, 'revenue')]).toEqual([]);
    expect(groupIds(balanceSheet.rows)).toEqual(['current', 'fixed', 'liabilities', 'equity']);
  });
  it('indents accounts one step under their group', () => {
    const depth = Object.fromEntries(flattenRows(profitLoss).map((r) => [r.row.id, r.depth]));
    expect(depth).toMatchObject({ revenue: 0, sales: 1, netRevenue: 0, cogs: 1, expenses: 0, wages: 1, totalExpenses: 0 });
  });
});

describe('the header menu: Excel, close, owner-only reopen (rules 4 and 5)', () => {
  const owner = { excel: true, close: true, reopen: true };
  const admin = { excel: true, close: true, reopen: false };
  it('an open period offers closing, not reopening', () => {
    expect(headerMenuEntries(false, owner)).toEqual(['excel', 'close']);
  });
  it('a closed period offers reopening to the owner only', () => {
    expect(headerMenuEntries(true, owner)).toEqual(['excel', 'reopen']);
    expect(headerMenuEntries(true, admin)).toEqual(['excel']);
  });
});

describe('periods: day, week, month, year (rule 4)', () => {
  const day = { year: 2026, month: 12, day: 13 };
  const id = textsOf('id');
  const en = textsOf('en');
  it.each([
    ['day', 'Untuk hari 13 Desember 2026', '13 Des 2026', '12 Des 2026'],
    ['week', 'Untuk minggu 7 – 13 Desember 2026', '7–13 Des 2026', '30 Nov–6 Des 2026'],
    ['month', 'Untuk bulan Desember 2026', 'Des 2026', 'Nov 2026'],
    ['year', 'Untuk tahun yang berakhir 31 Desember 2026', '2026', '2025'],
  ] as const)('%s: the line, its label and the previous one', (kind, line, label, previous) => {
    const p = periodOf(kind, day);
    expect(periodLine(p, id)).toBe(line);
    expect(periodLabel(p, 'id')).toBe(label);
    expect(periodLabel(previousPeriod(p), 'id')).toBe(previous);
  });
  it('the balance sheet is as of the last day', () => {
    expect(periodLine(periodOf('month', day), id, true)).toBe('Per 31 Desember 2026');
    expect(periodLine(periodOf('week', day), en, true)).toBe('As of 13 December 2026');
    expect(periodLabel(periodOf('year', day), 'en', true)).toBe('31 Dec 2026');
  });
  it('weeks run Monday to Sunday across months and years', () => {
    const w = periodOf('week', { year: 2027, month: 1, day: 1 });
    expect(w.start).toEqual({ year: 2026, month: 12, day: 28 });
    expect(w.end).toEqual({ year: 2027, month: 1, day: 3 });
    expect(longRange(w.start, w.end, 'en')).toBe('28 December 2026 – 3 January 2027');
    expect(previousPeriod(periodOf('month', { year: 2026, month: 3, day: 31 })).end).toEqual({ year: 2026, month: 2, day: 28 });
  });
});

describe('statementSheet (rule 6: numbers and formulas)', () => {
  const sheet = statementSheet(profitLoss, { company: 'Example Pharmacy', title: 'Profit and loss', changeHeading: 'Change' });
  const row = (label: string) => sheet.rows.find((r) => r.cells[0]?.value === label)!;
  it('puts labels in A, periods in B and C, the change in D', () => {
    expect(sheet.columns).toBe(4);
    expect(columnName(0)).toBe('A');
    expect(columnName(27)).toBe('AB');
    expect(row('Sales').cells.map((c) => c.value)).toEqual(['Sales', 1032400000, 921800000, (1032400000 - 921800000) / 921800000]);
  });
  it('gives subtotals and totals formulas over the rows they sum', () => {
    const at = (label: string) => sheet.rows.indexOf(row(label)) + 1;
    expect(row('Net revenue').cells[1].formula).toBe(`B${at('Sales')}+B${at('Sales returns')}`);
    expect(row('Gross profit').cells[2].formula).toBe(`C${at('Net revenue')}+C${at('Cost of goods sold')}`);
    expect(row('Net profit').cells[1]).toMatchObject({ value: 92383000, format: 'amount' });
    expect(row('Sales').cells[1].formula).toBeUndefined();
  });
  it('adds the balance check row with a formula', () => {
    const b = statementSheet(balanceSheet, { checkLabel: 'Check' });
    const check = b.rows.find((r) => r.kind === 'check')!;
    expect(check.cells[1].value).toBe(0);
    expect(check.cells[1].formula).toMatch(/^B\d+-B\d+$/);
  });
});

describe('printing (rule 6)', () => {
  it('turns the page text into CSS counters', () => {
    expect(pageCounter('Halaman {page} dari {pages}')).toBe('"Halaman " counter(page) " dari " counter(pages)');
  });
  it('puts the Draft / Final mark and the page numbers in the page margins', () => {
    const css = printCss({ status: 'Final', pageOf: 'Page {page} of {pages}' });
    expect(css).toContain('size: A4');
    expect(css).toContain('@bottom-left { content: "Final"');
    expect(css).toContain('"Page " counter(page) " of " counter(pages)');
    expect(css).toContain('[data-san-print-target]');
  });
});

describe('the phone compare line (rule 7)', () => {
  const day = { year: 2026, month: 12, day: 13 };
  it.each([
    ['year', 'id', 921800000, '2025: 921.800.000'],
    ['month', 'id', 921800000, 'Nov 2026: 921.800.000'],
    ['week', 'id', 921800000, '30 Nov–6 Des 2026: 921.800.000'],
    ['day', 'id', -10100000, '12 Des 2026: (10.100.000)'],
    ['year', 'en', 921800000, '2025: 921,800,000'],
    ['month', 'en', null, 'Nov 2026: –'],
  ] as const)('%s in %s: the previous period is named by its kind', (kind, lang, n, want) => {
    const previous = previousPeriod(periodOf(kind, day));
    expect(compareLine(periodLabel(previous, lang), n, lang)).toBe(want);
  });
  it('names the balance sheet by its last day', () => {
    const previous = previousPeriod(periodOf('year', day));
    expect(compareLine(periodLabel(previous, 'id', true), 151200000, 'id')).toBe('31 Des 2025: 151.200.000');
  });
  it('the period button reads kind · period', () => {
    expect(periodButtonText('Tahunan', '2026', 'Periode')).toBe('Tahunan · 2026');
    expect(periodButtonText('Bulanan', 'Des 2026', 'Periode')).toBe('Bulanan · Des 2026');
    expect(periodButtonText(undefined, 'Des 2026', 'Periode')).toBe('Des 2026');
    expect(periodButtonText(undefined, undefined, 'Periode')).toBe('Periode');
  });
  it('the phone layout is for screens only and never for the paper copy', () => {
    for (const styles of Object.values(phoneStyles)) {
      expect(Object.keys(styles)).toEqual(['mdDown']);
      expect(Object.keys((styles as { mdDown: object }).mdDown)).toEqual([
        '[data-statement-root]:not([data-static]) &',
      ]);
    }
  });
});

describe('printing hides what only works on screen (rule 6)', () => {
  const css = printCss({ status: 'Draft', pageOf: 'Page {page} of {pages}' });
  it('hides the fold chevrons', () => {
    expect(css).toContain('[data-san-print-target] [data-statement-fold] svg');
    expect(css).toMatch(/\[data-statement-fold\] svg, \[data-san-print-target\] button svg \{ display: none !important; \}/);
  });
  it('drops the dotted amount links', () => {
    expect(css).toContain('[data-san-print-target] button { text-decoration: none !important;');
  });
  it('the screen statement hides them in print too', () => {
    expect(statementStyles.groupButton._print).toMatchObject({ '& svg': { display: 'none' } });
    expect(statementStyles.amountButton._print).toMatchObject({ textDecoration: 'none' });
  });
});
