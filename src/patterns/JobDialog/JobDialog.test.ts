import { describe, expect, it } from 'vitest';
import { amountParts, durationText, estimateSecondsLeft, formatBytes, jobFraction } from './logic';

describe('jobFraction', () => {
  it('uses the amount first', () => {
    expect(jobFraction({ value: 48, total: 120 }, { current: 4, total: 5 })).toBeCloseTo(0.4);
  });
  it('counts the steps before the current one as done', () => {
    expect(jobFraction(undefined, { current: 2, total: 5 })).toBeCloseTo(0.2);
    expect(jobFraction(undefined, { current: 1, total: 5 })).toBe(0);
  });
  it('is null when nothing is known, and clamps to 0..1', () => {
    expect(jobFraction()).toBeNull();
    expect(jobFraction({ value: 5, total: 0 })).toBeNull();
    expect(jobFraction({ value: 150, total: 100 })).toBe(1);
    expect(jobFraction({ value: -3, total: 100 })).toBe(0);
  });
});

describe('formatBytes and amountParts', () => {
  it.each([
    [0, '0 B'],
    [900, '900 B'],
    [4.5 * 1024 * 1024, '4.5 MB'],
    [48 * 1024 * 1024, '48 MB'],
    [120 * 1024 * 1024, '120 MB'],
    [2.25 * 1024 ** 3, '2.3 GB'],
  ])('%d bytes is %s', (n, want) => {
    expect(formatBytes(n)).toBe(want);
  });
  it('gives the pieces of "48 MB / 120 MB · 40%"', () => {
    const mb = 1024 * 1024;
    expect(amountParts({ value: 48 * mb, total: 120 * mb, unit: 'bytes' })).toEqual({
      value: '48 MB',
      total: '120 MB',
      percent: '40',
    });
    expect(amountParts({ value: 7, total: 20 })).toEqual({ value: '7', total: '20', percent: '35' });
  });
  it('never shows 100% before the end', () => {
    expect(amountParts({ value: 999, total: 1000 }).percent).toBe('99');
  });
});

describe('estimateSecondsLeft', () => {
  it('guesses from the time spent and how far the job is', () => {
    expect(estimateSecondsLeft(40_000, 0.4)).toBe(60);
  });
  it('gives no guess too early', () => {
    expect(estimateSecondsLeft(1000, 0.5)).toBeNull();
    expect(estimateSecondsLeft(10_000, 0.01)).toBeNull();
    expect(estimateSecondsLeft(10_000, null)).toBeNull();
  });
  it('is 0 when done', () => {
    expect(estimateSecondsLeft(10_000, 1)).toBe(0);
  });
});

describe('durationText', () => {
  it.each([
    [0, { key: 'seconds', vars: { n: 5 } }],
    [12, { key: 'seconds', vars: { n: 15 } }],
    [59, { key: 'seconds', vars: { n: 60 } }],
    [61, { key: 'minutes', vars: { n: 1 } }],
    [600, { key: 'minutes', vars: { n: 10 } }],
    [3600 + 25 * 60, { key: 'hours', vars: { n: 1, m: 25 } }],
  ])('%d s', (s, want) => {
    expect(durationText(s)).toEqual(want);
  });
});
