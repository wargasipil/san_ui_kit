import { describe, expect, it } from 'vitest';
import { codeDigits, codeValue, digitBoxes, isCodeComplete } from './code';
import { maskEmail } from './maskEmail';

describe('codeDigits', () => {
  it('splits a code into one digit per box, empty boxes after', () => {
    expect(codeDigits('482', 6)).toEqual(['4', '8', '2', '', '', '']);
    expect(codeDigits('', 4)).toEqual(['', '', '', '']);
    expect(codeDigits(undefined, 2)).toEqual(['', '']);
  });

  it('keeps digits only and cuts what does not fit (a pasted "482 915-7")', () => {
    expect(codeDigits('482 915-7', 6)).toEqual(['4', '8', '2', '9', '1', '5']);
    expect(codeDigits('ab12', 4)).toEqual(['1', '2', '', '']);
  });

  it('cleans the boxes the user left, keeping empty places', () => {
    expect(digitBoxes(['4', 'a', '2'], 4)).toEqual(['4', '', '2', '']);
    expect(digitBoxes(['4', '', '2', '9', '1', '5', '7'], 6)).toEqual(['4', '', '2', '9', '1', '5']);
    expect(digitBoxes(['12', '3'], 2)).toEqual(['', '3']);
  });

  it('joins back into the code', () => {
    expect(codeValue(['4', '8', '2', '', '', ''])).toBe('482');
    expect(codeValue(codeDigits('482915', 6))).toBe('482915');
  });

  it('is complete only with a digit in every box', () => {
    expect(isCodeComplete('482915', 6)).toBe(true);
    expect(isCodeComplete('48291', 6)).toBe(false);
    expect(isCodeComplete('48291a', 6)).toBe(false);
    expect(isCodeComplete(undefined, 6)).toBe(false);
  });
});

describe('maskEmail', () => {
  it.each([
    ['san@getresolved.id', 's•••@getresolved.id'],
    ['heri.santoso@example.com', 'he•••@example.com'],
    ['a@b.co', 'a•••@b.co'],
    ['no-at-sign', 'no-at-sign'],
    ['@example.com', '@example.com'],
  ])('%s -> %s', (email, masked) => {
    expect(maskEmail(email)).toBe(masked);
  });
});
