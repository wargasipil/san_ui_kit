import { describe, expect, it } from 'vitest';
import { accountTypes, balances, startAccounts, startTxns, today } from './examples/apotek-sehat/finance/cash-bank/data';
import {
  balancesAfter,
  categories,
  checkRecord,
  checkTransfer,
  recordTxn,
  type RecordForm,
  type TransferForm,
  transferTxns,
} from './examples/apotek-sehat/finance/cash-bank/forms';
import { balanceOf, isOverdue, lastActivity, maskNumber, monthFlow, totalsOf, withRunning } from './examples/apotek-sehat/finance/cash-bank/ledger';
import { countTotal, difference, effectOf, likelyCauses, readCount, remaining } from './examples/apotek-sehat/finance/cash-bank/reconcile';

// The logic of the Cash & bank example (docs/src/examples/apotek-sehat/finance/cash-bank): the
// fake data adds up, the reconciliation and cash count maths, and the checks
// of the two money forms.

const byId = (id: string) => startAccounts.find((a) => a.id === id)!;
const balance = (id: string) => balanceOf(byId(id), startTxns);
const money = (n: number) => `Rp ${n}`;

describe('the data adds up', () => {
  it('ends each account on the balance the list shows, Rp 191.345.000 in all', () => {
    for (const a of startAccounts) expect(balance(a.id), a.id).toBe(balances[a.id]);
    const totals = totalsOf(startAccounts, startTxns);
    expect(totals.total).toBe(191345000);
    expect(totals.byType).toEqual({ cash: 17450000, bank: 169320000, wallet: 4575000 });
  });
  it('never takes an account below zero', () => {
    for (const a of startAccounts) {
      expect(a.opening, a.id).toBeGreaterThanOrEqual(0);
      const lowest = Math.min(...withRunning(a, startTxns).map((b) => b.balance));
      expect(lowest, a.id).toBeGreaterThanOrEqual(0);
    }
  });
  it('books each transfer on both accounts', () => {
    const outs = startTxns.filter((t) => t.kind === 'transferOut');
    for (const o of outs) {
      expect(startTxns.some((t) => t.kind === 'transferIn' && t.account === o.other && t.at === o.at && t.amount === -o.amount)).toBe(true);
    }
  });
  it('has an account of each type, unique ids and running balances in time order', () => {
    expect(accountTypes.every((type) => startAccounts.some((a) => a.type === type))).toBe(true);
    expect(new Set(startTxns.map((t) => t.id)).size).toBe(startTxns.length);
    const run = withRunning(byId('ops'), startTxns);
    expect(run[run.length - 1].balance).toBe(148320000);
    expect(run.map((b) => b.txn.at)).toEqual([...run.map((b) => b.txn.at)].sort());
  });
  it('makes the bank and one wallet overdue for reconciling, and the safe for counting', () => {
    expect(startAccounts.filter((a) => isOverdue(a, today)).map((a) => a.id)).toEqual(['safe', 'ops', 'wallet']);
  });
  it('gives the drawer one cash sale of Rp 1.230.000 today', () => {
    expect(lastActivity(startTxns, 'drawer', today)).toEqual({ kind: 'today', net: 1230000, count: 1 });
    expect(lastActivity(startTxns, 'payroll', today)).toMatchObject({ kind: 'earlier' });
  });
  it('sums the money in and out of a month', () => {
    const flow = monthFlow(startTxns, 'ops', 2026, 12);
    const dec = startTxns.filter((t) => t.account === 'ops' && t.at.startsWith('2026-12'));
    expect(flow.in - flow.out).toBe(dec.reduce((s, t) => s + t.amount, 0));
    expect(flow.inCount + flow.outCount).toBe(dec.length);
  });
  it('masks an account number down to its last four digits', () => {
    expect(maskNumber('0123 4567 4821')).toBe('•••• 4821');
  });
});

describe('reconciling', () => {
  const ops = byId('ops');
  it('is the bank balance minus the app balance', () => {
    expect(difference(148305000, 148320000)).toBe(-15000);
    expect(difference(100, 100)).toBe(0);
  });
  it('guesses the monthly admin fee the app has not booked yet, first', () => {
    const causes = likelyCauses(ops, startTxns, today, -15000);
    expect(causes[0]).toMatchObject({ kind: 'missing', amount: -15000 });
    expect(causes.length).toBeGreaterThan(1);
    expect(causes.slice(1).every((c) => c.kind === 'inTransit')).toBe(true);
  });
  it('finds nothing to explain when there is no difference', () => {
    expect(likelyCauses(ops, startTxns, today, 0)).toEqual([]);
  });
  it('takes what the ticked causes explain off the difference', () => {
    const [fee] = likelyCauses(ops, startTxns, today, -15000);
    expect(effectOf(fee)).toBe(-15000);
    expect(remaining(-15000, [fee])).toBe(0);
    expect(remaining(-15000, [])).toBe(-15000);
    const deposit = { id: 'x', kind: 'inTransit' as const, amount: 12000000, txn: startTxns[0] };
    // A deposit the bank had not booked yet: the bank shows 12.000.000 less.
    expect(remaining(-12000000, [deposit])).toBe(0);
    expect(remaining(-12015000, [deposit, fee])).toBe(0);
  });
  it('counts a cash drawer note by note, plus the coins', () => {
    const counts = { 100000: 18, 50000: 9, 20000: 6, 10000: 4, 5000: 5, 2000: 3, 1000: 4 };
    expect(countTotal(counts, 5000)).toBe(2450000);
    expect(countTotal({}, null)).toBe(0);
    expect(readCount('1a2')).toBe(12);
    expect(readCount('')).toBe(0);
  });
});

describe('the Move money form', () => {
  const form = (extra: Partial<TransferForm>): TransferForm => ({
    from: 'safe',
    to: 'ops',
    amount: 12000000,
    fee: null,
    when: new Date(2026, 11, 13, 15, 10),
    note: '',
    ...extra,
  });
  it('accepts a move within the balance', () => {
    expect(checkTransfer(form({}), balance, money)).toEqual({});
  });
  it('wants two different accounts', () => {
    expect(checkTransfer(form({ from: null, to: null }), balance, money)).toMatchObject({
      from: { key: 'cash.err.fromRequired' },
      to: { key: 'cash.err.toRequired' },
    });
    expect(checkTransfer(form({ to: 'safe' }), balance, money).to).toEqual({ key: 'cash.err.sameAccount' });
  });
  it('wants an amount above 0 and within the balance, fee included', () => {
    expect(checkTransfer(form({ amount: null }), balance, money).amount?.key).toBe('cash.err.amountRequired');
    expect(checkTransfer(form({ amount: 0 }), balance, money).amount?.key).toBe('cash.err.amountRequired');
    expect(checkTransfer(form({ amount: 15000000 }), balance, money)).toEqual({});
    expect(checkTransfer(form({ amount: 15000000, fee: 6500 }), balance, money).amount).toEqual({
      key: 'cash.err.amountOver',
      vars: { balance: 'Rp 15000000' },
    });
  });
  it('shows both balances after the move, the fee off the source', () => {
    expect(balancesAfter(form({ fee: 6500 }), balance)).toEqual({ from: 2993500, to: 160320000 });
    expect(balancesAfter(form({ to: null }), balance)).toEqual({ from: 3000000, to: null });
  });
  it('books the move on both accounts, and the fee on the source', () => {
    const rows = transferTxns(form({ fee: 6500, note: ' Setoran harian ' }));
    expect(rows.map((r) => [r.account, r.kind, r.amount, r.at])).toEqual([
      ['safe', 'transferOut', -12000000, '2026-12-13T15:10'],
      ['ops', 'transferIn', 12000000, '2026-12-13T15:10'],
      ['safe', 'transferFee', -6500, '2026-12-13T15:10'],
    ]);
    expect(rows[0].note).toBe('Setoran harian');
  });
});

describe('the Record transaction form', () => {
  const form = (extra: Partial<RecordForm>): RecordForm => ({
    direction: 'out',
    account: 'ops',
    amount: 1450000,
    category: 'utilities',
    day: today,
    note: '',
    proof: null,
    ...extra,
  });
  it('wants an account, an amount, a category of its direction and a day', () => {
    expect(checkRecord(form({}))).toEqual({});
    expect(checkRecord(form({ account: null, amount: 0, category: '', day: null }))).toEqual({
      account: { key: 'cash.err.accountRequired' },
      amount: { key: 'cash.err.amountRequired' },
      category: { key: 'cash.err.categoryRequired' },
      day: { key: 'cash.err.whenRequired' },
    });
    // A money-out category does not fit money in.
    expect(checkRecord(form({ direction: 'in' })).category?.key).toBe('cash.err.categoryRequired');
    expect(categories.in).toContain('ownerCapital');
  });
  it('books money out as a negative movement, money in as a positive one', () => {
    expect(recordTxn(form({ note: 'PLN', proof: 'struk.jpg' }), '15:10')).toEqual({
      account: 'ops',
      at: '2026-12-13T15:10',
      amount: -1450000,
      kind: 'record',
      category: 'utilities',
      note: 'PLN',
      proof: 'struk.jpg',
    });
    expect(recordTxn(form({ direction: 'in', category: 'refund' }), '09:00').amount).toBe(1450000);
  });
});
