import { describe, expect, it } from 'vitest';
import {
  caretAfterDigits,
  formatMoney,
  groupDigits,
  MINUS,
  moneyText,
  parseMoney,
  reformatMoney,
  thousandsSeparator,
} from './money';

describe('formatMoney', () => {
  it('groups digits by the language: dots in Indonesian, commas in English', () => {
    expect(formatMoney(12000000, 'id')).toBe('Rp 12.000.000');
    expect(formatMoney(12000000, 'en')).toBe('Rp 12,000,000');
    expect(formatMoney(860000, 'id')).toBe('Rp 860.000');
    expect(formatMoney(0, 'id')).toBe('Rp 0');
    expect(formatMoney(999, 'id')).toBe('Rp 999');
  });
  it('shows a negative amount with a minus, and "+" when asked', () => {
    expect(formatMoney(-15000, 'id')).toBe(`${MINUS}Rp 15.000`);
    expect(formatMoney(3715000, 'id', { sign: true, currency: '' })).toBe('+3.715.000');
    expect(formatMoney(-2340000, 'id', { sign: true, currency: '' })).toBe(`${MINUS}2.340.000`);
    expect(formatMoney(0, 'id', { sign: true })).toBe('Rp 0');
  });
  it('rounds to whole amounts and takes another currency', () => {
    expect(formatMoney(1234.6, 'en', { currency: 'IDR' })).toBe('IDR 1,235');
  });
});

describe('parseMoney', () => {
  it('reads every digit and skips separators and spaces', () => {
    expect(parseMoney('12.000.000')).toBe(12000000);
    expect(parseMoney('12,000,000')).toBe(12000000);
    expect(parseMoney(' 12 000 ')).toBe(12000);
    expect(parseMoney('Rp 5.000')).toBe(5000);
  });
  it('is null without a digit', () => {
    expect(parseMoney('')).toBeNull();
    expect(parseMoney('-')).toBeNull();
    expect(parseMoney('abc')).toBeNull();
  });
  it('reads a minus only when negatives are allowed', () => {
    expect(parseMoney('-15.000')).toBe(15000);
    expect(parseMoney('-15.000', true)).toBe(-15000);
    expect(parseMoney(`${MINUS}15.000`, true)).toBe(-15000);
    expect(parseMoney('-0', true)).toBe(0);
  });
  it('stops at 15 digits, the most a number holds exactly', () => {
    expect(parseMoney('1234567890123456789')).toBe(123456789012345);
  });
});

describe('moneyText, groupDigits and thousandsSeparator', () => {
  it('shows a value the way the field does, without the currency', () => {
    expect(moneyText(148305000, 'id')).toBe('148.305.000');
    expect(moneyText(-15000, 'en')).toBe('-15,000');
    expect(moneyText(null, 'id')).toBe('');
    expect(moneyText(undefined, 'id')).toBe('');
  });
  it('groups by three from the right', () => {
    expect(groupDigits('1', '.')).toBe('1');
    expect(groupDigits('1000', '.')).toBe('1.000');
    expect(groupDigits('123456789', ',')).toBe('123,456,789');
    expect(thousandsSeparator('id')).toBe('.');
    expect(thousandsSeparator('en')).toBe(',');
  });
});

describe('reformatMoney (typing)', () => {
  it('regroups while typing at the end, the caret staying at the end', () => {
    expect(reformatMoney('1200', 4, 'id')).toEqual({ text: '1.200', caret: 5, value: 1200 });
    expect(reformatMoney('1.2000', 6, 'id')).toEqual({ text: '12.000', caret: 6, value: 12000 });
    expect(reformatMoney('12,0000', 7, 'en')).toEqual({ text: '120,000', caret: 7, value: 120000 });
  });
  it('keeps the caret after the same digit when typing in the middle', () => {
    // "12.000" with the caret after "12", typing "5": "125.000"... read as 125000.
    expect(reformatMoney('125.000', 3, 'id')).toEqual({ text: '125.000', caret: 3, value: 125000 });
    // "1.000" with the caret after "1", typing "9": "19.000"
    expect(reformatMoney('19.000', 2, 'id')).toEqual({ text: '19.000', caret: 2, value: 19000 });
    // "999.999" with the caret after the first "9", typing "1": "9.199.999", the caret after "1"
    expect(reformatMoney('91.99.999', 2, 'id')).toEqual({ text: '9.199.999', caret: 3, value: 9199999 });
  });
  it('drops letters, and leading zeros together with the caret position they held', () => {
    expect(reformatMoney('12a', 3, 'id')).toEqual({ text: '12', caret: 2, value: 12 });
    expect(reformatMoney('0012', 4, 'id')).toEqual({ text: '12', caret: 2, value: 12 });
    expect(reformatMoney('0', 1, 'id')).toEqual({ text: '0', caret: 1, value: 0 });
    expect(reformatMoney('', 0, 'id')).toEqual({ text: '', caret: 0, value: null });
  });
  it('takes the digit before a separator removed with Backspace', () => {
    // "12.000" with the caret after the dot; Backspace removes the dot.
    expect(reformatMoney('12000', 2, 'id', { previous: '12.000', inputType: 'deleteContentBackward' })).toEqual({
      text: '1.000',
      caret: 1,
      value: 1000,
    });
  });
  it('takes the digit after a separator removed with Delete', () => {
    // "12.000" with the caret before the dot; Delete removes the dot.
    expect(reformatMoney('12000', 2, 'id', { previous: '12.000', inputType: 'deleteContentForward' })).toEqual({
      text: '1.200',
      caret: 3,
      value: 1200,
    });
  });
  it('removes a digit as usual with Backspace', () => {
    expect(reformatMoney('12.00', 5, 'id', { previous: '12.000', inputType: 'deleteContentBackward' })).toEqual({
      text: '1.200',
      caret: 5,
      value: 1200,
    });
  });
  it('keeps a leading minus only when negatives are allowed', () => {
    expect(reformatMoney('-15000', 6, 'id', { allowNegative: true })).toEqual({ text: '-15.000', caret: 7, value: -15000 });
    expect(reformatMoney('-', 1, 'id', { allowNegative: true })).toEqual({ text: '-', caret: 1, value: null });
    expect(reformatMoney('-15000', 6, 'id')).toEqual({ text: '15.000', caret: 6, value: 15000 });
  });
  it('stops at 15 digits', () => {
    const r = reformatMoney('1234567890123456', 16, 'en');
    expect(r.value).toBe(123456789012345);
    expect(r.text).toBe('123,456,789,012,345');
  });
  it('places the caret after the n-th digit', () => {
    expect(caretAfterDigits('1.234.567', 4)).toBe(5);
    expect(caretAfterDigits('1.234.567', 0)).toBe(0);
    expect(caretAfterDigits('-1.234', 0, 1)).toBe(1);
    expect(caretAfterDigits('1.234', 9)).toBe(5);
  });
});
