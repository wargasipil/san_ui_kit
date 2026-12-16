import { describe, expect, it } from 'vitest';
import { buyCatalog, today } from './examples/apotek-sehat/shared/buying/data';
import { startBuyOrders } from './examples/apotek-sehat/shared/buying/orderData';
import { type BuyOrder, dueOf, linesFor, owedOf, poStatus, poTotal, receivedValue } from './examples/apotek-sehat/shared/buying/orders';
import { countsOf, inView, searchPo, shownOrders } from './examples/apotek-sehat/purchasing/purchases/filter';
import {
  addFromText,
  addLine,
  checkForm,
  errorCount,
  fillSuggestions,
  formOf,
  formTotal,
  makeOrder,
  newForm,
  overAgreed,
  setLine,
  setSupplier,
} from './examples/apotek-sehat/purchasing/purchases/form';
import { applyPayment, cancelOrder, checkPay, nextNo, sendOrder, startPayForm } from './examples/apotek-sehat/purchasing/purchases/pay';
import { applyReceipt, checkReceive, hasErrors, parseExpiry, receiveCount, startReceive } from './examples/apotek-sehat/purchasing/purchases/receive';
import { canCancel, lateDays, nextAction, stepsOf } from './examples/apotek-sehat/purchasing/purchases/status';
import { startOrders } from './examples/apotek-sehat/inventory/suppliers/data';

// The logic of the Purchase orders example (docs/src/examples/apotek-sehat/purchasing/purchases)
// and the shared POs it reads with the Suppliers example: the made-up data,
// the chips and the period, the Create PO form, Receive goods and Pay.

const orders = startBuyOrders();
const po = (no: string): BuyOrder => {
  const o = orders.find((x) => x.no === no);
  if (!o) throw new Error(no);
  return o;
};

describe('the shared POs', () => {
  it('have unique numbers, and every PO the Suppliers example shows is one of them, with the same total', () => {
    expect(new Set(orders.map((o) => o.no)).size).toBe(orders.length);
    for (const s of startOrders) expect(poTotal(po(s.no)), s.no).toBe(s.total);
  });
  it('make lines that add up to the total exactly, with positive prices and quantities', () => {
    for (const [total, items, seed] of [[8_420_000, 14, 3], [1_950_000, 4, 7], [960_000, 3, 5], [5_150_000, 15, 11]]) {
      const lines = linesFor(total, items, seed);
      expect(lines).toHaveLength(items);
      expect(new Set(lines.map((l) => l.sku)).size).toBe(items);
      expect(lines.reduce((s, l) => s + l.qty * l.price, 0)).toBe(total);
      expect(lines.every((l) => l.qty >= 1 && l.price > 0 && l.price % 100 === 0)).toBe(true);
    }
    expect(orders.every((o) => o.lines.every((l) => l.qty > 0 && l.price > 0))).toBe(true);
  });
  it('count the chips: needs action = 1 draft + 3 sent + 1 part received + 2 received unpaid', () => {
    const c = countsOf(orders);
    expect([c.action, c.draft, c.sent, c.partial, c.received, c.cancelled]).toEqual([7, 1, 3, 1, 2, 3]);
    expect(c.closed).toBe(orders.length - 10);
  });
  it('keep the part-received PO of the mockup: 50 of 90 boxes in, Rp 3.180.000 owed, due 12 Jan', () => {
    const o = po('PO-2612-018');
    expect([poStatus(o), poTotal(o), receivedValue(o), owedOf(o)]).toEqual(['partial', 5_400_000, 3_180_000, 3_180_000]);
    expect(dueOf(o)).toEqual({ year: 2027, month: 1, day: 12 });
    expect(nextAction(o)).toBe('receiveRest');
    expect(stepsOf(o).map((s) => s.state)).toEqual(['done', 'done', 'current', 'todo', 'todo']);
  });
  it('make PO-2611-009 received, unpaid and 4 days past due; a draft starts at its first step', () => {
    const o = po('PO-2611-009');
    expect([poStatus(o), owedOf(o), nextAction(o)]).toEqual(['received', 8_420_000, 'pay']);
    expect(lateDays(o, dueOf(o), today)).toBe(4);
    const draft = po('PO-2612-022');
    expect([poStatus(draft), nextAction(draft), canCancel(draft)]).toEqual(['draft', 'send', true]);
    expect(stepsOf(draft)[0].state).toBe('current');
    expect(nextAction(po('PO-2612-014'))).toBeNull();
  });
});

describe('the list', () => {
  it('shows what needs action in any period; the period narrows the rest', () => {
    const month = shownOrders(orders, 'month', 'action', null, today).map((o) => o.no);
    expect(month).toContain('PO-2611-009');
    expect(month).toHaveLength(7);
    expect(shownOrders(orders, 'month', 'closed', null, today).every((o) => o.created.month === 12)).toBe(true);
    expect(orders.filter((o) => inView(o, 'last', 'PEM-002', today)).every((o) => o.supplier === 'PEM-002')).toBe(true);
  });
  it('searches the number, the supplier and the medicines', () => {
    const o = po('PO-2612-018');
    expect(searchPo(o, 'rimba')).toBe(true);
    expect(searchPo(o, 'omeprazole')).toBe(true);
    expect(searchPo(o, '2612-018')).toBe(true);
    expect(searchPo(o, 'cetirizine')).toBe(false);
  });
});

describe('Create PO', () => {
  it('prices a line at the agreed price, else the last price, and marks a price above the agreement', () => {
    let f = addLine(addLine(newForm('PEM-001'), 'AMX-500', 30), 'OMP-020', 10);
    expect(f.lines.map((l) => l.price)).toEqual([78_000, 93_100]);
    const omp = f.lines[1];
    expect(overAgreed(f, omp)).toBeNull();
    f = setLine(f, omp.key, { price: 96_000 });
    expect(overAgreed(f, f.lines[1])).toBe(93_100);
    expect(addLine(newForm('PEM-005'), 'CTZ-010').lines[0].price).toBe(buyCatalog.find((m) => m.sku === 'CTZ-010')!.price);
  });
  it('adds by barcode (one more when the medicine is there) and fills the restock suggestions', () => {
    const f = addFromText(newForm(), '8990001000028')!;
    expect(f.lines.map((l) => [l.sku, l.qty])).toEqual([['AMX-500', '1']]);
    expect(addFromText(f, '8990001000028')!.lines[0].qty).toBe('2');
    expect(addFromText(f, 'zzz')).toBeNull();
    expect(fillSuggestions(newForm()).lines.map((l) => [l.sku, l.qty])).toEqual([
      ['AMX-500', '25'],
      ['PCT-500', '28'],
      ['OMP-020', '7'],
      ['CFX-500', '6'],
    ]);
  });
  it('re-prices the untouched lines when the supplier changes', () => {
    const f = setSupplier(addLine(newForm('PEM-001'), 'OMP-020'), 'PEM-002');
    expect(f.lines[0].price).toBe(92_000);
  });
  it('asks for a supplier, a warehouse, a line, whole quantities and prices', () => {
    const empty = { ...newForm(), warehouse: '' };
    expect(checkForm(empty)).toEqual({ supplier: true, warehouse: true, noLines: true, lines: {} });
    const f = setLine(setLine(addLine(newForm('PEM-001'), 'LNS-030'), 1, { qty: '0' }), 1, { price: null });
    expect(errorCount(checkForm(f))).toBe(2);
    expect(errorCount(checkForm(addLine(newForm('PEM-001'), 'AMX-500', 3)))).toBe(0);
  });
  it('makes a draft or a sent PO with the next number; Duplicate fills the form again', () => {
    const f = addLine(addLine(newForm('PEM-001'), 'AMX-500', 30), 'PCT-500', 50);
    expect(nextNo(orders)).toBe('PO-2612-023');
    const draft = makeOrder(f, nextNo(orders), 'Rina', false);
    const sent = makeOrder(f, nextNo(orders), 'Rina', true);
    expect([poStatus(draft), poStatus(sent), poTotal(sent), formTotal(f)]).toEqual(['draft', 'sent', 4_440_000, 4_440_000]);
    expect(formOf(po('PO-2612-018'), true)).toMatchObject({ supplier: 'PEM-001', day: today });
    expect(formOf(po('PO-2612-018'), true).lines).toHaveLength(3);
  });
});

describe('Receive goods', () => {
  const o = po('PO-2612-018');
  it('starts with what is still to come', () => {
    const f = startReceive(o);
    expect(f.lines.map((l) => [l.sku, l.left, l.qty])).toEqual([
      ['PCT-500', 30, '30'],
      ['OMP-020', 10, '10'],
    ]);
    expect(receiveCount(f)).toBe(40);
  });
  it('asks for the invoice, and a batch and an expiry after this month on every line that came', () => {
    const f = startReceive(o);
    const e = checkReceive({ ...f, lines: [{ ...f.lines[0], batch: 'B1', expiry: '12/28' }, f.lines[1]] });
    expect(e).toEqual({ invoice: true, lines: { 'OMP-020': { batch: true, expiry: 'required' } } });
    const past = checkReceive({ ...f, invoice: 'F-1', lines: f.lines.map((l) => ({ ...l, batch: 'B', expiry: '12/26', qty: '0' })) });
    expect(past.none).toBe(true);
    const bad = checkReceive({ ...f, invoice: 'F-1', lines: [{ ...f.lines[0], qty: '31', batch: 'B', expiry: '13/27' }] });
    expect(bad.lines['PCT-500']).toEqual({ qty: true, expiry: 'format' });
    const old = checkReceive({ ...f, invoice: 'F-1', lines: [{ ...f.lines[0], batch: 'B', expiry: '12/2026' }] });
    expect(old.lines['PCT-500']).toEqual({ expiry: 'past' });
    expect([parseExpiry('01/27'), parseExpiry('1/2028'), parseExpiry('2028-01')]).toEqual([
      { year: 2027, month: 1 },
      { year: 2028, month: 1 },
      null,
    ]);
  });
  it('adds the goods and the receipt; the rest makes the PO received', () => {
    const f = startReceive(o);
    const lines = f.lines.map((l) => ({ ...l, batch: 'B2612-31', expiry: '12/28' }));
    const form = { ...f, invoice: 'F-88231', lines };
    expect(hasErrors(checkReceive(form))).toBe(false);
    const after = applyReceipt(o, form, 'Rina');
    expect([poStatus(after), after.receipts.length, after.receipts[1]]).toEqual([
      'received',
      2,
      { day: today, by: 'Rina', invoice: 'F-88231', items: 2, qty: 40 },
    ]);
    const part = applyReceipt(o, { ...form, lines: [{ ...lines[0], qty: '10' }, { ...lines[1], qty: '0' }] }, 'Rina');
    expect([poStatus(part), part.lines[1].received]).toEqual(['partial', 30]);
  });
});

describe('Pay, send and cancel', () => {
  it('pays what is owed at most; paid in full and received, the PO closes', () => {
    const o = po('PO-2611-009');
    const f = startPayForm(o);
    expect(f).toEqual({ amount: 8_420_000, account: 'ops', day: today });
    const checks = [checkPay({ ...f, amount: 9_000_000 }, o), checkPay({ ...f, amount: null }, o), checkPay(f, o)];
    expect(checks).toEqual(['over', 'required', null]);
    expect(poStatus(applyPayment(o, { ...f, amount: 1_000_000 }, 'Rina'))).toBe('received');
    expect(poStatus(applyPayment(o, f, 'Rina'))).toBe('closed');
  });
  it('sends a draft and cancels a PO nothing came in on', () => {
    const draft = po('PO-2612-022');
    expect(poStatus(sendOrder(draft))).toBe('sent');
    expect(poStatus(cancelOrder(draft))).toBe('cancelled');
    expect(canCancel(po('PO-2612-018'))).toBe(false);
  });
});
