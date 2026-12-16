import { describe, expect, it } from 'vitest';
import { startOrders, startPaid, startSuppliers, today } from './examples/apotek-sehat/inventory/suppliers/data';
import { applyFilter, filterCount, startFilter, type SupplierRow } from './examples/apotek-sehat/inventory/suppliers/filter';
import { checkForm, formOf, nextCode, readForm, type SupForm, supplierOf } from './examples/apotek-sehat/inventory/suppliers/form';
import { billsOf, billStatus, dayDiff, debtOf, dueState, leftOf, listTotals, openOrders, yearBought } from './examples/apotek-sehat/inventory/suppliers/ledger';
import { lastReceived, medicinesOf } from './examples/apotek-sehat/inventory/suppliers/medicines';
import { allocate, applyPayments, checkPay, leftOfChosen, type PayForm, startPay, unpaidOf } from './examples/apotek-sehat/inventory/suppliers/pay';
import { initialsOf } from './examples/apotek-sehat/inventory/suppliers/words';

// The logic of the Suppliers example (docs/src/examples/apotek-sehat/inventory/suppliers): the
// fake data adds up to what the pages show, the due states, the pay maths and
// the add / edit form's checks.

const bills = billsOf(startOrders, startSuppliers, startPaid);
const money = (n: number) => `Rp ${n}`;
const rowsOf = (b = bills): SupplierRow[] =>
  startSuppliers.map((s) => ({ s, debt: debtOf(s.code, b, today), open: openOrders(startOrders, s.code) }));

describe('the data adds up', () => {
  it('owes Rp 10.760.000 to 2 suppliers, Rp 8.420.000 of it in 1 bill past due, with 4 open POs', () => {
    expect(listTotals(startSuppliers, startOrders, bills, today)).toEqual({
      debt: 10_760_000,
      owing: 2,
      late: 8_420_000,
      lateBills: 1,
      openOrders: 4,
    });
  });
  it('makes Rimba Sehat Farma 3 days late and Bening Medika due soon (20 Dec, part paid)', () => {
    expect(debtOf('PEM-001', bills, today)).toEqual({
      amount: 8_420_000,
      bills: 1,
      state: 'late',
      due: { year: 2026, month: 12, day: 10 },
      lateDays: 3,
    });
    const bening = debtOf('PEM-002', bills, today);
    expect(bening).toMatchObject({ amount: 2_340_000, state: 'soon', due: { year: 2026, month: 12, day: 20 } });
    expect(billStatus(bills.find((b) => b.po === 'PO-2611-028')!)).toBe('partial');
    expect(debtOf('PEM-003', bills, today)).toMatchObject({ amount: 0, state: 'paid', due: null });
  });
  it('gives Rimba Sehat Farma 38 POs this year for Rp 186.400.000, the last restock PO-2612-014 with 12 medicines', () => {
    expect(yearBought(startOrders, 'PEM-001', 2026)).toEqual({ total: 186_400_000, count: 38 });
    const last = lastReceived(startOrders, 'PEM-001')!;
    expect([last.no, last.received, last.items]).toEqual(['PO-2612-014', { year: 2026, month: 12, day: 10 }, 12]);
  });
  it('makes every supplier its planned POs, with unique numbers and positive totals', () => {
    expect(new Set(startOrders.map((o) => o.no)).size).toBe(startOrders.length);
    expect(startOrders.every((o) => o.total > 0 && o.items > 0)).toBe(true);
    expect(yearBought(startOrders, 'PEM-002', 2026)).toEqual({ total: 74_900_000, count: 21 });
    expect(yearBought(startOrders, 'PEM-004', 2026)).toEqual({ total: 52_300_000, count: 15 });
    expect(startOrders.filter((o) => o.status === 'sent').map((o) => o.no)).toEqual([
      'PO-2612-021',
      'PO-2612-018',
      'PO-2612-016',
      'PO-2612-020',
    ]);
  });
  it('makes each supplier its medicines, unique by SKU, the last PO’s on its day', () => {
    const meds = medicinesOf('PEM-001', startOrders);
    expect(meds).toHaveLength(46);
    expect(new Set(meds.map((m) => m.sku)).size).toBe(46);
    expect(meds.filter((m) => m.last.day === 10 && m.last.month === 12)).toHaveLength(12);
    expect(medicinesOf('PEM-999', startOrders)).toEqual([]);
  });
});

describe('due states', () => {
  const bill = (due: { year: number; month: number; day: number }, paid = 0) => ({
    po: 'X',
    supplier: 'S',
    received: due,
    due,
    total: 100,
    paid,
  });
  it('is late after the due day, soon within 7 days, open later, paid when nothing is left', () => {
    expect(dueState(bill({ year: 2026, month: 12, day: 12 }), today)).toBe('late');
    expect(dueState(bill({ year: 2026, month: 12, day: 13 }), today)).toBe('soon');
    expect(dueState(bill({ year: 2026, month: 12, day: 20 }), today)).toBe('soon');
    expect(dueState(bill({ year: 2026, month: 12, day: 21 }), today)).toBe('open');
    expect(dueState(bill({ year: 2026, month: 11, day: 1 }, 100), today)).toBe('paid');
  });
  it('counts days between two dates, signed', () => {
    expect(dayDiff({ year: 2026, month: 12, day: 10 }, today)).toBe(3);
    expect(dayDiff(today, { year: 2026, month: 12, day: 10 })).toBe(-3);
    expect(dayDiff(today, today)).toBe(0);
  });
});

describe('the list', () => {
  it('shows the active suppliers at first, and filters by debt', () => {
    const rows = rowsOf();
    expect(applyFilter(rows, startFilter).map((r) => r.s.code)).toEqual(['PEM-001', 'PEM-002', 'PEM-003', 'PEM-004']);
    expect(applyFilter(rows, { statuses: [], debt: 'owing' }).map((r) => r.s.code)).toEqual(['PEM-001', 'PEM-002']);
    expect(applyFilter(rows, { statuses: ['active'], debt: 'late' }).map((r) => r.s.code)).toEqual(['PEM-001']);
    expect(applyFilter(rows, { statuses: ['archived'], debt: 'all' }).map((r) => r.s.code)).toEqual(['PEM-005']);
    expect([filterCount(startFilter), filterCount({ statuses: [], debt: 'late' }), filterCount({ statuses: ['active'], debt: 'owing' })]).toEqual([1, 1, 2]);
  });
  it('makes the logo from the name', () => {
    expect(initialsOf('Rimba Sehat Farma')).toBe('RS');
    expect(initialsOf('nusa')).toBe('N');
  });
});

describe('paying bills', () => {
  it('starts on the oldest unpaid bill with what is left on it, or on the bill given', () => {
    const form = startPay(bills, 'PEM-001', today, 'ops');
    expect(form).toEqual({ bills: ['PO-2611-009'], amount: 8_420_000, account: 'ops', day: today, note: '' });
    expect(startPay(bills, 'PEM-002', today, 'ops', 'PO-2611-028').amount).toBe(2_340_000);
    expect(startPay(bills, 'PEM-003', today, 'ops')).toMatchObject({ bills: [], amount: null });
  });
  it('checks the bills, the amount against what is left, the account and the day', () => {
    const form: PayForm = { bills: [], amount: null, account: null, day: null, note: '' };
    expect(Object.keys(checkPay(form, bills, money)).sort()).toEqual(['account', 'amount', 'bills', 'day']);
    const over = checkPay({ ...form, bills: ['PO-2611-009'], amount: 9_000_000, account: 'ops', day: today }, bills, money);
    expect(over).toEqual({ amount: { key: 'sup.err.amountOver', vars: { left: 'Rp 8420000' } } });
    expect(checkPay({ ...form, bills: ['PO-2611-009'], amount: 8_420_000, account: 'ops', day: today }, bills, money)).toEqual({});
  });
  it('spreads a payment over the chosen bills, oldest due first, and never pays more than is left', () => {
    const two = [
      { po: 'B', supplier: 'S', received: today, due: { year: 2026, month: 12, day: 20 }, total: 500, paid: 0 },
      { po: 'A', supplier: 'S', received: today, due: { year: 2026, month: 12, day: 1 }, total: 300, paid: 100 },
    ];
    expect(leftOfChosen(two, ['A', 'B'])).toBe(700);
    expect(allocate(two, ['A', 'B'], 400)).toEqual([
      { po: 'A', amount: 200 },
      { po: 'B', amount: 200 },
    ]);
    expect(allocate(two, ['B'], 9_999)).toEqual([{ po: 'B', amount: 500 }]);
    expect(unpaidOf(two, 'S').map((b) => b.po)).toEqual(['A', 'B']);
  });
  it('marks a bill paid in full or in part, and updates the tiles and the warning state', () => {
    const half = applyPayments(startPaid, allocate(bills, ['PO-2611-009'], 4_000_000));
    const after = billsOf(startOrders, startSuppliers, half);
    const b = after.find((x) => x.po === 'PO-2611-009')!;
    expect([leftOf(b), billStatus(b)]).toEqual([4_420_000, 'partial']);
    const full = applyPayments(half, allocate(after, ['PO-2611-009'], 4_420_000));
    const done = billsOf(startOrders, startSuppliers, full);
    expect(debtOf('PEM-001', done, today)).toMatchObject({ amount: 0, state: 'paid' });
    expect(listTotals(startSuppliers, startOrders, done, today)).toMatchObject({ debt: 2_340_000, owing: 1, late: 0, lateBills: 0 });
  });
});

describe('the add / edit form', () => {
  const blank: SupForm = {
    code: '',
    name: '',
    phone: '',
    email: '',
    address: '',
    city: '',
    termDays: '',
    bank: '',
    accountNo: '',
    holder: '',
  };
  const form = (extra: Partial<SupForm>): SupForm => ({ ...blank, ...extra });
  it('asks for the name only; the rest may stay empty', () => {
    expect(checkForm(blank, startSuppliers)).toEqual({ name: { key: 'sup.err.nameRequired' } });
    expect(checkForm(form({ name: 'Cahaya Contoh' }), startSuppliers)).toEqual({});
  });
  it('refuses a taken code, bad formats and a term that is not 0 to 180 days', () => {
    expect(checkForm(form({ name: 'X', code: 'pem-002' }), startSuppliers).code).toEqual({
      key: 'sup.err.codeTaken',
      vars: { code: 'PEM-002', name: 'Bening Medika Distribusi' },
    });
    const errors = checkForm(
      form({ name: 'X', code: 'PEM 9', email: 'a@', phone: '021-abc', termDays: '200', accountNo: '12a' }),
      startSuppliers,
    );
    expect(Object.fromEntries(Object.entries(errors).map(([k, v]) => [k, v?.key]))).toEqual({
      code: 'sup.err.codeFormat',
      email: 'sup.err.email',
      phone: 'sup.err.phone',
      termDays: 'sup.err.termDays',
      accountNo: 'sup.err.accountNo',
    });
    expect(checkForm(formOf(startSuppliers[0]), startSuppliers, 'PEM-001')).toEqual({});
  });
  it('makes the next PEM code and a 30-day term when left empty', () => {
    expect(nextCode(startSuppliers)).toBe('PEM-006');
    expect(nextCode([])).toBe('PEM-001');
    expect(supplierOf(form({ name: 'X' }), 'PEM-006').termDays).toBe(30);
    expect(supplierOf(form({ name: 'X', termDays: '14' }), 'PEM-006').termDays).toBe(14);
  });
  it('reads and trims every field', () => {
    const data = new FormData();
    data.set('name', '  Cahaya Contoh ');
    data.set('termDays', ' 14');
    expect(readForm(data)).toEqual(form({ name: 'Cahaya Contoh', termDays: '14' }));
  });
});
