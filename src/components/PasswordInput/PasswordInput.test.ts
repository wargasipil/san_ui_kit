import { describe, expect, it } from 'vitest';
import {
  checkPasswordRules,
  defaultPasswordRules,
  passesPasswordRules,
  passwordStrength,
  type PasswordRule,
} from './strength';

describe('passwordStrength', () => {
  it.each([
    ['', 0, 'empty'],
    ['a', 1, 'weak'],
    ['Abc12!x', 1, 'weak'], // under 8 characters: weak whatever it holds
    ['abcdefgh', 1, 'weak'], // long enough, nothing else
    ['abcdefg1', 2, 'fair'], // 8 + a digit (the register mockup: no capital yet)
    ['Abcdefg1', 3, 'strong'], // 8 + digit + both cases
    ['Abcdefg1!', 4, 'veryStrong'], // + a symbol
    ['abcdefghijkl', 2, 'fair'], // 12+ letters only
    ['Abcdefghijk12!@', 4, 'veryStrong'], // capped at 4
  ] as const)('%j -> %i (%s)', (password, score, level) => {
    expect(passwordStrength(password)).toEqual({ score, level });
  });

  it('counts spaces and other characters as symbols', () => {
    expect(passwordStrength('abcd efg1').score).toBe(3);
  });
});

describe('password rules', () => {
  it('default rules: at least 8 characters, a number, a capital letter', () => {
    expect(defaultPasswordRules.map((r) => r.id)).toEqual(['length', 'number', 'capital']);
    expect(checkPasswordRules('abcdefg1').map((r) => r.passed)).toEqual([true, true, false]);
    expect(checkPasswordRules('Abc').map((r) => r.passed)).toEqual([false, false, true]);
    expect(passesPasswordRules('Abcdefg1')).toBe(true);
    expect(passesPasswordRules('abcdefg1')).toBe(false);
  });

  it('takes the app rules in their order', () => {
    const rules: PasswordRule[] = [
      { id: 'long', label: 'At least 12 characters', test: (p) => p.length >= 12 },
      { id: 'noName', label: 'Not your name', test: (p) => !/san/i.test(p) },
    ];
    expect(checkPasswordRules('san-is-long-enough', rules).map((r) => [r.rule.id, r.passed])).toEqual([
      ['long', true],
      ['noName', false],
    ]);
    expect(passesPasswordRules('a-very-long-one', rules)).toBe(true);
  });
});
