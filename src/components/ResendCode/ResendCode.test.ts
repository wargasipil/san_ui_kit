import { describe, expect, it } from 'vitest';
import { formatCountdown, secondsLeft } from './countdown';

describe('countdown', () => {
  it.each([
    [42, '0:42'],
    [65, '1:05'],
    [0, '0:00'],
    [720, '12:00'],
    [41.2, '0:42'],
    [-3, '0:00'],
  ])('%d s -> %s', (s, text) => {
    expect(formatCountdown(s)).toBe(text);
  });

  it('rounds the seconds left up, never below 0', () => {
    expect(secondsLeft(10_000, 0)).toBe(10);
    expect(secondsLeft(10_000, 9_001)).toBe(1);
    expect(secondsLeft(10_000, 10_000)).toBe(0);
    expect(secondsLeft(10_000, 12_000)).toBe(0);
  });
});
