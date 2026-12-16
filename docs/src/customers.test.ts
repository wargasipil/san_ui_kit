import { describe, expect, it } from 'vitest';
import { startCustomers, startPaid, startPrescriptions, startReceipts, today } from './examples/apotek-sehat/selling/customers/data';
import { applyFilter } from './examples/apotek-sehat/selling/customers/filter';
import { bpjsText, checkForm, type CustForm, customerOf, digitsOf, formOf, nextId, npwpText, readForm } from './examples/apotek-sehat/selling/customers/form';
import { isLate, leftOf, receivablesOf, rowsOf, sortByLast, statsOf, yearReceipts } from './examples/apotek-sehat/selling/customers/ledger';
import { allocate, applyPayments, checkReceive, type ReceiveForm, startReceive } from './examples/apotek-sehat/selling/customers/receive';
import { allergyOf, allergyWarning, monthYear } from './examples/apotek-sehat/selling/customers/words';

// The logic of the Customers example (docs/src/examples/apotek-sehat/selling/customers): the
// fake data adds up to what the pages show, the list's order and filter, the
// BPJS / NPWP checks, the allergy warning and the receive-payment maths.

const owed = receivablesOf(startReceipts, startPaid);
const active = startCustomers.filter((c) => c.status === 'active');
const rows = rowsOf(active, startReceipts, owed, startPrescriptions, today);
const row = (id: string) => rows.find((r) => r.c.id === id)!;
const money = (n: number) => `Rp ${n}`;

describe('the data adds up', () => {
  it('gives Laras Pratiwi 14 purchases for Rp 1.240.000, Rp 88.600 on average, the last on 6 Dec', () => {
    const s = statsOf('C-0001', startReceipts, today);
    expect([s.count, s.total, s.average]).toEqual([14, 1_240_000, 88_600]);
    expect(s.last?.at).toBe('2026-12-06T10:42');
    expect(s.last?.items).toEqual(['Amlodipine 5 mg', 'Metformin 500 mg']);
  });
  it('makes every customer the planned count and sum in the last twelve months', () => {
    const plan: Record<string, [number, number]> = {
      'C-0002': [5, 486_000],
      'C-0003': [22, 12_800_000],
      'C-0004': [2, 210_000],
      'C-0005': [9, 1_035_000],
      'C-0006': [7, 640_000],
      'C-0007': [3, 195_000],
    };
    for (const [id, [count, total]] of Object.entries(plan)) {
      const s = statsOf(id, startReceipts, today);
      expect([s.count, s.total], id).toEqual([count, total]);
    }
    expect(startReceipts.every((r) => r.total > 0 && r.items.length > 0)).toBe(true);
    expect(new Set(startReceipts.map((r) => r.no)).size).toBe(startReceipts.length);
  });
  it('never dates a purchase before the customer was added, nor after today', () => {
    for (const c of startCustomers) {
      for (const r of startReceipts.filter((x) => x.customer === c.id)) {
        const day = r.at.slice(0, 10);
        const added = `${c.added.year}-${String(c.added.month).padStart(2, '0')}-${String(c.added.day).padStart(2, '0')}`;
        expect(day >= added && day <= '2026-12-13', `${c.id} ${r.no}`).toBe(true);
      }
    }
  });
  it('has Klinik Kenanga Sehat owe Rp 2.100.000 and Sinta Maharani Rp 150.000, 10 days late', () => {
    expect(row('C-0003').owed).toBe(2_100_000);
    expect(row('C-0006').owed).toBe(150_000);
    const sinta = owed.find((r) => r.customer === 'C-0006')!;
    expect([isLate(sinta, today), sinta.due]).toEqual([true, { year: 2026, month: 12, day: 3 }]);
    expect(row('C-0001')).toMatchObject({ owed: 0, activeRx: 1 });
  });
});

describe('the list', () => {
  it('starts with the latest purchase first', () => {
    expect(sortByLast(rows).map((r) => r.c.name)).toEqual([
      'Bima Saputra',
      'Klinik Kenanga Sehat',
      'Yusuf Ramadhan',
      'Laras Pratiwi',
      'Sinta Maharani',
      'Wulan Anggraeni',
      'Rudi Kurniawan',
    ]);
  });
  it('filters by BPJS, NPWP and what needs attention, all of them together', () => {
    const names = (on: Parameters<typeof applyFilter>[1]) => applyFilter(rows, on).map((r) => r.c.id);
    expect(names(['bpjs'])).toEqual(['C-0001', 'C-0004', 'C-0005', 'C-0006']);
    expect(names(['npwp'])).toEqual(['C-0003', 'C-0005']);
    expect(names(['attention'])).toEqual(['C-0001', 'C-0003', 'C-0005', 'C-0006']);
    expect(names(['bpjs', 'npwp', 'attention'])).toEqual(['C-0005']);
    expect(names([])).toHaveLength(7);
  });
  it('counts a year of purchases per customer for the Purchases tab', () => {
    expect(yearReceipts('C-0003', startReceipts, today)).toHaveLength(22);
  });
});

describe('the add / edit form', () => {
  const blank: CustForm = { name: '', phone: '', bpjs: '', npwp: '', address: '', note: '' };
  const form = (extra: Partial<CustForm>): CustForm => ({ ...blank, ...extra });
  it('asks for the name only', () => {
    expect(checkForm(blank)).toEqual({ name: { key: 'cust.err.nameRequired' } });
    expect(checkForm(form({ name: 'Nadia' }))).toEqual({});
  });
  it('takes a BPJS number of 13 digits, typed with or without spaces', () => {
    expect(checkForm(form({ name: 'X', bpjs: '0001 2345 6789 0' }))).toEqual({});
    expect(checkForm(form({ name: 'X', bpjs: '000123456789' })).bpjs).toEqual({ key: 'cust.err.bpjs', vars: { n: 12 } });
    expect(checkForm(form({ name: 'X', bpjs: '0001-2345-6789-01' })).bpjs?.key).toBe('cust.err.bpjs');
    expect(checkForm(form({ name: 'X', bpjs: '000123456789A' })).bpjs?.key).toBe('cust.err.bpjs');
  });
  it('takes an NPWP of 15 or 16 digits, dots and dashes allowed', () => {
    expect(checkForm(form({ name: 'X', npwp: '01.234.567.8-901.000' }))).toEqual({});
    expect(checkForm(form({ name: 'X', npwp: '3276012345670001' }))).toEqual({});
    expect(checkForm(form({ name: 'X', npwp: '01.234.567.8-901.00' })).npwp).toEqual({ key: 'cust.err.npwp', vars: { n: 14 } });
  });
  it('stores the numbers as digits and shows them grouped', () => {
    expect(customerOf(form({ name: 'X', bpjs: '0001 2345 6789 0', npwp: '01.234.567.8-901.000' }))).toMatchObject({
      bpjs: '0001234567890',
      npwp: '012345678901000',
    });
    expect(bpjsText('0001234567890')).toBe('0001 2345 6789 0');
    expect(npwpText('012345678901000')).toBe('01.234.567.8-901.000');
    expect(npwpText('3276012345670001')).toBe('3276 0123 4567 0001');
    expect(digitsOf(' 01.2-3 ')).toBe('0123');
    expect(customerOf(formOf(startCustomers[0]))).toMatchObject({ bpjs: startCustomers[0].bpjs });
  });
  it('reads the fields and makes the next id', () => {
    const data = new FormData();
    data.set('name', ' Nadia ');
    expect(readForm(data)).toEqual(form({ name: 'Nadia' }));
    expect(nextId(startCustomers)).toBe('C-0009');
  });
});

describe('the allergy warning', () => {
  const t = (key: string, vars?: Record<string, unknown>) => (vars ? `${key}(${JSON.stringify(vars)})` : key);
  it('finds an allergy in the note and names the medicine group to check', () => {
    expect(allergyOf('Alergi penisilin')).toBe('Alergi penisilin');
    expect(allergyOf('Obat rutin amlodipine. Allergic to aspirin, asma')).toBe('Allergic to aspirin');
    expect(allergyOf('Bayar tempo 30 hari')).toBeNull();
    expect(allergyWarning('Alergi penisilin', t as never)).toBe(
      'cust.warn.allergy({"allergy":"Alergi penisilin","group":"cust.warn.groupAntibiotic"})',
    );
    expect(allergyWarning('Alergi udang', t as never)).toContain('cust.warn.groupAny');
  });
  it('writes the month a customer was added', () => {
    expect(monthYear({ year: 2025, month: 3, day: 3 }, 'id')).toBe('Mar 2025');
  });
});

describe('receiving a payment', () => {
  it('starts on the oldest open purchase, or the one given', () => {
    expect(startReceive(owed, 'C-0003', today, 'drawer')).toEqual({
      receipts: ['S-2611-0352'],
      amount: 700_000,
      account: 'drawer',
      day: today,
      note: '',
    });
    expect(startReceive(owed, 'C-0003', today, 'drawer', 'S-2612-0451').amount).toBe(1_400_000);
  });
  it('checks the amount against what is left on the chosen purchases', () => {
    const form: ReceiveForm = { receipts: ['S-2611-0352'], amount: 800_000, account: 'drawer', day: today, note: '' };
    expect(checkReceive(form, owed, money)).toEqual({ amount: { key: 'cust.err.amountOver', vars: { left: 'Rp 700000' } } });
    expect(Object.keys(checkReceive({ ...form, receipts: [], amount: null, account: null, day: null }, owed, money)).sort()).toEqual([
      'account',
      'amount',
      'day',
      'receipts',
    ]);
  });
  it('pays the oldest first and clears what is owed', () => {
    const pay = allocate(owed, ['S-2611-0352', 'S-2612-0451'], 1_000_000);
    expect(pay).toEqual([
      { no: 'S-2611-0352', amount: 700_000 },
      { no: 'S-2612-0451', amount: 300_000 },
    ]);
    const after = receivablesOf(startReceipts, applyPayments(startPaid, pay));
    expect(after.filter((r) => r.customer === 'C-0003').map((r) => [r.no, leftOf(r)])).toEqual([['S-2612-0451', 1_100_000]]);
    const done = receivablesOf(startReceipts, applyPayments(startPaid, allocate(owed, ['S-2611-0034'], 150_000)));
    expect(done.some((r) => r.customer === 'C-0006')).toBe(false);
  });
});
