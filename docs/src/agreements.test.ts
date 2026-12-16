import { describe, expect, it } from 'vitest';
import { agreementStatus, overAgreed, startAgreements, today } from './examples/apotek-sehat/shared/buying/data';
import { agrCounts, filtered, inQuick, noFilter, searchAgr } from './examples/apotek-sehat/purchasing/agreements/filter';
import {
  addLine,
  applyForm,
  checkForm,
  editForm,
  headErrors,
  lastPrice,
  lineErrors,
  newForm,
  overlaps,
  renewForm,
  setLine,
} from './examples/apotek-sehat/purchasing/agreements/form';

// The logic of the Price agreements example (docs/src/examples/apotek-sehat/purchasing/agreements):
// the chips' counts, the filter and search, the form's lines and checks (no
// medicine and unit twice, in the form or against an overlapping agreement)
// and what saving does to the list.

const list = startAgreements();
const ymd = (year: number, month: number, day: number) => ({ year, month, day });
const byId = (id: string) => list.find((a) => a.id === id)!;

describe('the list', () => {
  it('counts the chips of the mockup: 46 in force, 3 ending, 1 upcoming, 12 expired', () => {
    expect(agrCounts(list)).toEqual({ inForce: 46, ending: 3, upcoming: 1, expired: 12 });
  });
  it('keeps the ending ones in "In force" too', () => {
    const k3 = byId('K-003');
    expect(agreementStatus(k3)).toBe('ending');
    expect(inQuick(k3, 'inForce') && inQuick(k3, 'ending')).toBe(true);
    expect(inQuick(byId('K-004'), 'inForce')).toBe(false);
  });
  it('filters by supplier and unit', () => {
    const one = filtered(list, { ...noFilter, supplier: 'PEM-002' });
    expect(one.length).toBeGreaterThan(0);
    expect(one.every((a) => a.supplier === 'PEM-002')).toBe(true);
    expect(filtered(list, { supplier: 'PEM-002', unit: 'bottle' }).map((a) => a.id)).toContain('K-004');
  });
  it('searches the supplier and the medicine', () => {
    expect(searchAgr(byId('K-001'), 'rimba')).toBe(true);
    expect(searchAgr(byId('K-001'), 'amoxi')).toBe(true);
    expect(searchAgr(byId('K-001'), 'omepra')).toBe(false);
  });
  it('shows the red line only when the last purchase cost more', () => {
    expect(overAgreed(byId('K-001'))).toBe(3000);
    expect(overAgreed(byId('K-003'))).toBe(4000);
    expect(overAgreed(byId('K-002'))).toBe(0);
  });
});

describe('the form', () => {
  it('adds a medicine in a unit the form does not have yet', () => {
    let f = addLine(newForm('PEM-005'), 'AMX-500');
    f = addLine(f, 'AMX-500');
    expect(f.lines.map((l) => l.unit)).toEqual(['box', 'strip']);
    f = addLine(f, 'AMX-500');
    expect(f.lines[2].unit).toBe('box');
  });
  it('blocks the same medicine and unit twice in the form', () => {
    let f = addLine(addLine(newForm('PEM-005'), 'OMP-020'), 'OMP-020');
    f = setLine(setLine(f, 1, { price: 90000 }), 2, { price: 91000 });
    const e = checkForm(f, list);
    expect(e.lines[1]).toBeUndefined();
    expect(e.lines[2].conflict).toEqual({ kind: 'line', n: 1 });
  });
  it('blocks an agreement of the same supplier whose dates overlap', () => {
    const f = setLine(addLine(newForm('PEM-002'), 'OMP-020'), 1, { price: 90000 });
    const c = checkForm(f, list).lines[1].conflict;
    expect(c?.kind === 'agreement' && c.agreement.id).toBe('K-003');
    // from 1 Jan 2027 it no longer overlaps K-003, which ends on 31 Dec 2026
    expect(checkForm({ ...f, from: ymd(2027, 1, 1) }, list).lines[1]).toBeUndefined();
    // another supplier is free
    expect(checkForm({ ...f, supplier: 'PEM-005' }, list).lines[1]).toBeUndefined();
  });
  it('asks for the supplier, the first day, an end after it, a line and its price', () => {
    const e = checkForm({ supplier: '', from: null, to: null, lines: [] }, list);
    expect([e.supplier, e.from, e.noLines]).toEqual([true, true, true]);
    const f = addLine({ ...newForm('PEM-005'), to: today }, 'CTM-004');
    const e2 = checkForm(f, list);
    expect(e2.to).toBe(true);
    expect(e2.lines[1].price).toBe(true);
    expect([headErrors(e2), lineErrors(e2)]).toEqual([1, 1]);
  });
  it('tells overlapping periods, open ends included', () => {
    expect(overlaps(ymd(2026, 1, 1), ymd(2026, 6, 30), ymd(2026, 6, 30), null)).toBe(true);
    expect(overlaps(ymd(2026, 1, 1), ymd(2026, 6, 30), ymd(2026, 7, 1), null)).toBe(false);
    expect(overlaps(ymd(2027, 1, 1), null, ymd(2026, 1, 1), null)).toBe(true);
  });
  it('edits an agreement without blocking it against itself', () => {
    const f = editForm(byId('K-003'));
    expect(checkForm(f, list).lines).toEqual({});
    const saved = applyForm(list, setLine(f, 1, { price: 90000 }), 99);
    expect(saved.ids).toEqual(['K-003']);
    expect(saved.list.find((a) => a.id === 'K-003')).toMatchObject({ price: 90000, lastBought: 96000 });
    expect(saved.list.length).toBe(list.length);
  });
  it('renews from the day after the end, for twelve months', () => {
    const f = renewForm(byId('K-003'));
    expect([f.from, f.to]).toEqual([ymd(2027, 1, 1), ymd(2027, 12, 31)]);
    expect(checkForm(f, list).lines).toEqual({});
    const expired = list.find((a) => agreementStatus(a) === 'expired')!;
    expect(renewForm(expired).from).toEqual(today);
  });
  it('saves new lines with the next numbers', () => {
    const f = setLine(addLine(newForm('PEM-005'), 'CTM-004'), 1, { price: 8000 });
    const saved = applyForm(list, f, 61);
    expect(saved.ids).toEqual(['K-061']);
    expect(saved.list.at(-1)).toMatchObject({ id: 'K-061', supplier: 'PEM-005', sku: 'CTM-004', unit: 'box', price: 8000 });
  });
  it('hints the last price paid', () => {
    expect(lastPrice(list, 'PEM-001', 'AMX-500', 'box')).toBe(81000);
    expect(lastPrice(list, 'PEM-005', 'AMX-500', 'box')).toBe(78000);
    expect(lastPrice(list, 'PEM-005', 'AMX-500', 'strip')).toBeNull();
  });
});
