import { describe, expect, it } from 'vitest';
import { sparklinePoints } from './sparkline';

describe('sparklinePoints', () => {
  it('spreads the series over the width, the largest value at the top', () => {
    expect(sparklinePoints([0, 10, 5], 100, 20, 0)).toBe('0,20 50,0 100,10');
  });
  it('keeps the padding inside the box', () => {
    expect(sparklinePoints([0, 10], 100, 20, 2)).toBe('2,18 98,2');
  });
  it('draws a flat series and a single value in the middle', () => {
    expect(sparklinePoints([3, 3, 3], 100, 20, 0)).toBe('0,10 50,10 100,10');
    expect(sparklinePoints([7], 100, 20, 0)).toBe('0,10 100,10');
  });
  it('gives no points without values and skips values that are not numbers', () => {
    expect(sparklinePoints([], 100, 20)).toBe('');
    expect(sparklinePoints([Number.NaN, 0, 10], 100, 20, 0)).toBe('0,20 100,0');
  });
});
