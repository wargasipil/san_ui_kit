import { describe, expect, it } from 'vitest';
import { checkRx, lineErrors, makeRx, newForm, patientErrors, withIssued } from './examples/apotek-sehat/selling/prescriptions/form';
import { rxCounts } from './examples/apotek-sehat/selling/prescriptions/filter';
import { countsOf, inPeriod, shownSales } from './examples/apotek-sehat/selling/orders/filter';
import { itemsText } from './examples/apotek-sehat/selling/orders/columns';
import { buyerOf, creditDays, itemsPayText, whenText } from './examples/apotek-sehat/selling/orders/cardText';
import {
  addLine,
  allergyHits,
  finishProblem,
  findMedicines,
  lineTotal,
  nudge,
  quickAmounts,
  setQty,
  subtotal,
} from './examples/apotek-sehat/shared/selling/cart';
import { catalog, customerOf, medicineOf, today } from './examples/apotek-sehat/shared/selling/data';
import { fill, givenOf, remaining, rxStatus, startPrescriptions } from './examples/apotek-sehat/shared/selling/prescriptions';
import { changeOf, owed, saleTotal, startSales, takings } from './examples/apotek-sehat/shared/selling/sales';

// The logic of the selling examples (Cashier, Orders, Prescriptions): the
// cart, the made-up sales and prescriptions behind the lists, and the new
// prescription form's checks.

const mockupCart = [
  { sku: 'PCT-500', qty: 3 },
  { sku: 'AMX-500', qty: 1 },
  { sku: 'VTC-500', qty: 2 },
];
const t = (key: string, vars?: Record<string, unknown>) => `${key}${vars ? JSON.stringify(vars) : ''}`;

describe('the cashier cart', () => {
  it('adds the mockup cart up to Rp 102,500 and nudges the bulk price of Vitamin C', () => {
    expect(subtotal(mockupCart)).toBe(102500);
    expect(nudge({ sku: 'VTC-500', qty: 2 })).toEqual({ more: 1, price: 30000 });
    expect(nudge({ sku: 'VTC-500', qty: 3 })).toBeNull();
    expect(lineTotal({ sku: 'VTC-500', qty: 3 })).toBe(90000);
    expect(nudge({ sku: 'PCT-500', qty: 1 })).toBeNull();
  });
  it('adds to a line or makes a new one, and removes a line at zero', () => {
    expect(addLine(mockupCart, 'PCT-500')[0].qty).toBe(4);
    expect(addLine(mockupCart, 'ORS-200').at(-1)).toEqual({ sku: 'ORS-200', qty: 1 });
    expect(setQty(mockupCart, 'AMX-500', 0).map((l) => l.sku)).toEqual(['PCT-500', 'VTC-500']);
  });
  it('offers exact and three round amounts above the total', () => {
    expect(quickAmounts(102500)).toEqual([105000, 110000, 150000]);
    expect(quickAmounts(100000)).toEqual([105000, 110000, 150000]);
    expect(quickAmounts(0)).toEqual([]);
  });
  it('says what is missing before a sale can finish', () => {
    expect(finishProblem([], 'cash', null, null)).toBe('empty');
    expect(finishProblem(mockupCart, 'cash', 150000, null)).toBe('rx');
    expect(finishProblem(mockupCart, 'cash', 100000, 'R-0412')).toBe('short');
    expect(finishProblem(mockupCart, 'cash', 150000, 'R-0412')).toBeNull();
    expect(finishProblem(mockupCart, 'qris', null, 'R-0412')).toBeNull();
  });
  it('warns about the customer allergy and finds medicines by name or scanned code', () => {
    expect(allergyHits(mockupCart, customerOf('P-001')).map((m) => m.sku)).toEqual(['AMX-500']);
    expect(allergyHits(mockupCart, customerOf('P-002'))).toEqual([]);
    expect(findMedicines('amox').found.map((m) => m.sku)).toEqual(['AMX-500', 'AMX-S125']);
    expect(findMedicines('8990001000011').exact?.sku).toBe('PCT-500');
    expect(findMedicines('  ').found).toEqual([]);
  });
});

describe('the made-up sales', () => {
  const sales = startSales();
  const todays = sales.filter((s) => inPeriod(s, 'today'));
  it('has the mockup counts today: 52 sales, 48 done, 2 unpaid, 1 draft, 1 refunded', () => {
    expect(countsOf(todays)).toEqual({ all: 52, done: 48, unpaid: 2, draft: 1, refunded: 1 });
  });
  it('keeps the mockup sale J-2612-0194: Rp 102,500 paid with Rp 150,000, Rp 47,500 change', () => {
    const s = sales.find((x) => x.no === 'J-2612-0194')!;
    expect([saleTotal(s), s.paid, changeOf(s)]).toEqual([102500, 150000, 47500]);
    expect(s.rx).toBe('R-0412');
  });
  it('has unique numbers, all positive, newest first', () => {
    expect(new Set(sales.map((s) => s.no)).size).toBe(sales.length);
    expect(sales.every((s) => /^J-2612-\d{4}$/.test(s.no))).toBe(true);
    expect(sales[0].no).toBe('J-2612-0194');
  });
  it('counts the takings without drafts and refunds, and what a credit sale still owes', () => {
    const day = takings(todays);
    expect(day.count).toBe(50);
    const credit = sales.find((x) => x.no === 'J-2612-0171')!;
    expect(owed(credit)).toBe(saleTotal(credit) - 50000);
    expect(shownSales(sales, 'today', 'unpaid', { pay: null }).map((s) => s.no)).toEqual(['J-2612-0190', 'J-2612-0171']);
    expect(shownSales(sales, 'today', 'all', { pay: 'credit' })).toHaveLength(2);
  });
  it('writes the medicines of a row in one line', () => {
    const one = sales.find((x) => x.no === 'J-2612-0190')!;
    expect(itemsText(t as never, one)).toContain('ord.qtyOne');
    const three = sales.find((x) => x.no === 'J-2612-0194')!;
    expect(itemsText(t as never, three)).toBe('Paracetamol 500 mg, Amoxicillin 500 mg ord.moreItems{"n":1}');
  });
  it('writes a sale card on phones: buyer, time and cashier, items and payment', () => {
    const texts = { t: t as never, lang: 'id' as const };
    const mockup = sales.find((x) => x.no === 'J-2612-0194')!;
    expect(buyerOf(t as never, mockup)).toBe('Siti Rahmawati');
    expect(whenText(texts, mockup)).toBe('ord.cardWhen{"at":"19:20","cashier":"Dewi"}');
    expect(itemsPayText(t as never, mockup)).toBe('ord.itemMany{"n":3} · sell.payKind.cash');
    const walkIn = sales.find((x) => x.no === 'J-2612-0193')!;
    expect(buyerOf(t as never, walkIn)).toBe('ord.walkIn');
    const credit = sales.find((x) => x.no === 'J-2612-0190')!;
    expect(creditDays(credit)).toBe(30);
    expect(itemsPayText(t as never, credit)).toBe('ord.itemOne · ord.payCredit{"n":30}');
    const older = sales.find((x) => x.date.day === 13)!;
    expect(whenText(texts, older)).toMatch(/^ord\.cardWhen\{"at":"13 Des \d\d:\d\d"/);
  });
  it('sells no real brand: the povidone iodine is PVI-030', () => {
    expect(catalog.some((m) => /betadine/i.test(m.name))).toBe(false);
    expect(medicineOf('PVI-030').name).toBe('Povidone iodine 30 ml');
    expect(sales.find((x) => x.no === 'J-2612-0185')!.lines[0].sku).toBe('PVI-030');
  });
});

describe('the made-up prescriptions', () => {
  const list = startPrescriptions();
  it('has the mockup counts: 12 active, 140 done, 9 expired, 2 cancelled', () => {
    expect(rxCounts(list)).toEqual({ active: 12, done: 140, expired: 9, cancelled: 2, all: 163 });
  });
  it('keeps R-0412: 2 of 3 items given, Amoxicillin left', () => {
    const r = list.find((x) => x.no === 'R-0412')!;
    expect(givenOf(r)).toEqual({ given: 2, total: 3 });
    expect(remaining(r)).toEqual([{ sku: 'AMX-500', qty: 1 }]);
    const after = fill(r, 'J-2612-0195', [{ sku: 'AMX-500', qty: 1 }]);
    expect(rxStatus(after)).toBe('done');
    expect(after.fills).toEqual(['J-2612-0101', 'J-2612-0195']);
  });
  it('marks R-0398 expired once its 90 days are over', () => {
    expect(rxStatus(list.find((x) => x.no === 'R-0398')!)).toBe('expired');
  });
});

describe('the new prescription form', () => {
  it('asks for the patient, the doctor and one medicine', () => {
    const e = checkRx(newForm());
    expect([e.patient, e.doctor, e.noLines]).toEqual([true, true, true]);
    expect(patientErrors(e)).toBe(2);
    expect(lineErrors(e)).toBe(1);
  });
  it('checks each filled line and leaves empty lines out', () => {
    const f = { ...newForm(), patient: 'P-001', doctor: 'dr. Andi Wijaya' };
    f.lines = [
      { key: 1, sku: 'AML-005', qty: '3', use: '1 × sehari pagi' },
      { key: 2, sku: '', qty: '0', use: '' },
      { key: 3, sku: '', qty: '', use: '' },
    ];
    expect(checkRx(f).lines).toEqual({ 2: { sku: true, qty: true } });
    f.lines = f.lines.filter((l) => l.key !== 2);
    expect(lineErrors(checkRx(f))).toBe(0);
    const rx = makeRx(f, 413);
    expect([rx.no, rx.lines.length, rx.lines[0].given, rx.validUntil]).toEqual(['R-0413', 1, 0, { year: 2027, month: 3, day: 14 }]);
  });
  it('moves valid-until with the issue date until it is picked', () => {
    const f = withIssued(newForm(), { year: 2026, month: 12, day: 1 });
    expect(f.until).toEqual({ year: 2027, month: 3, day: 1 });
    const set = withIssued({ ...f, untilSet: true }, today);
    expect(set.until).toEqual({ year: 2027, month: 3, day: 1 });
    expect(checkRx({ ...set, until: today }).until).toBe(true);
  });
});
