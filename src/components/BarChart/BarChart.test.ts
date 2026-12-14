import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { SanProvider } from '../../SanProvider';
import { BarChart } from './BarChart';
import {
  barPath,
  barSlots,
  chartMax,
  chartTicks,
  hasSeries,
  labelPlace,
  labelStep,
  linePath,
  niceMax,
  shownLabel,
  tickWidth,
  yOf,
} from './scale';

describe('niceMax', () => {
  it('rounds up to a round top', () => {
    expect(niceMax(4_812_000)).toBe(5_000_000);
    expect(niceMax(92)).toBe(100);
    expect(niceMax(180)).toBe(200);
    expect(niceMax(2100)).toBe(2500);
    expect(niceMax(1000)).toBe(1000);
    expect(niceMax(7)).toBe(8);
    expect(niceMax(5_200_000)).toBe(6_000_000);
    expect(niceMax(3500)).toBe(4000);
  });
  it('gives 1 for nothing to show', () => {
    expect(niceMax(0)).toBe(1);
    expect(niceMax(-5)).toBe(1);
    expect(niceMax(Number.NaN)).toBe(1);
  });
});

describe('chartMax and chartTicks', () => {
  it('takes the biggest value of every series', () => {
    expect(chartMax([{ label: 'a', value: 10, compare: 40 }, { label: 'b', value: 20, line: 12 }])).toBe(40);
    expect(chartMax([])).toBe(1);
  });
  it('ticks are 0, half and top', () => {
    expect(chartTicks(5_000_000)).toEqual([0, 2_500_000, 5_000_000]);
  });
});

describe('yOf', () => {
  it('maps 0 to the base and the top to 0', () => {
    expect(yOf(0, 100, 160)).toBe(160);
    expect(yOf(100, 100, 160)).toBe(0);
    expect(yOf(50, 100, 160)).toBe(80);
  });
  it('clamps values outside the scale', () => {
    expect(yOf(-10, 100, 160)).toBe(160);
    expect(yOf(200, 100, 160)).toBe(0);
  });
});

describe('barSlots', () => {
  it('centres one bar per slot, at most 32 px wide', () => {
    const slots = barSlots(7, 0, 700);
    expect(slots).toHaveLength(7);
    expect(slots[0].center).toBe(50);
    expect(slots[0].width).toBe(32);
    expect(slots[6].center).toBe(650);
  });
  it('takes 70% of a narrow slot and starts after the axis', () => {
    const slots = barSlots(10, 40, 200);
    expect(slots[0].width).toBeCloseTo(14);
    expect(slots[0].center).toBe(50);
  });
  it('gives nothing for no points or no room', () => {
    expect(barSlots(0, 0, 100)).toEqual([]);
    expect(barSlots(3, 0, 0)).toEqual([]);
  });
});

describe('labelStep and shownLabel', () => {
  it('shows every label when they fit', () => {
    expect(labelStep(7, 700, 40)).toBe(1);
  });
  it('skips labels on narrow widths', () => {
    expect(labelStep(14, 280, 45)).toBe(3);
    expect(labelStep(24, 300, 30)).toBe(3);
  });
  it('always shows the last label and counts back from it', () => {
    const shown = Array.from({ length: 7 }, (_, i) => shownLabel(i, 7, 2));
    expect(shown).toEqual([true, false, true, false, true, false, true]);
    expect(shownLabel(13, 14, 3)).toBe(true);
    expect(shownLabel(12, 14, 3)).toBe(false);
  });
});

describe('labelPlace', () => {
  it('centres a label that fits and anchors one that would leave the chart to that edge', () => {
    expect(labelPlace(100, 20, 30, 300)).toEqual({ x: 100, anchor: 'middle' });
    expect(labelPlace(295, 20, 30, 300)).toEqual({ x: 300, anchor: 'end' });
    expect(labelPlace(35, 20, 30, 300)).toEqual({ x: 30, anchor: 'start' });
  });
});

describe('barPath', () => {
  it('draws a bar with rounded top corners', () => {
    expect(barPath(10, 20, 20, 100)).toBe('M10,100 V24 Q10,20 14,20 H26 Q30,20 30,24 V100 Z');
  });
  it('draws nothing for a zero bar', () => {
    expect(barPath(10, 100, 20, 100)).toBe('');
  });
  it('keeps the corners inside a short bar', () => {
    expect(barPath(0, 98, 10, 100)).toBe('M0,100 V100 Q0,98 2,98 H8 Q10,98 10,100 V100 Z');
  });
});

describe('linePath', () => {
  it('joins the points and moves them down by top', () => {
    expect(linePath([10, 20, 30], [0, 50, 100], 100, 100, 5)).toBe('M10,105 L20,55 L30,5');
  });
  it('breaks at a missing value and drops lone points', () => {
    expect(linePath([1, 2, 3, 4, 5], [10, 20, undefined, 30, undefined], 100, 100)).toBe('M1,90 L2,80');
    expect(linePath([1, 2], [undefined, undefined], 100, 100)).toBe('');
  });
});

describe('hasSeries and tickWidth', () => {
  it('finds a series', () => {
    expect(hasSeries([{ label: 'a', value: 1 }], 'compare')).toBe(false);
    expect(hasSeries([{ label: 'a', value: 1, line: 2 }], 'line')).toBe(true);
  });
  it('makes room for the widest tick', () => {
    expect(tickWidth(['0', '2,5 jt', '5 jt'])).toBe(47);
  });
});

describe('BarChart', () => {
  const render = (props: Parameters<typeof BarChart>[0]) =>
    renderToString(createElement(SanProvider, null, createElement(BarChart, props)));

  it('renders one picture and a table of formatted values', () => {
    const html = render({
      label: 'Revenue',
      data: [
        { label: 'Sun', value: 100, compare: 80 },
        { label: 'Mon', value: 200, compare: 90 },
      ],
      highlight: 1,
      format: (v) => `Rp ${v}`,
    });
    expect(html).toContain('role="img"');
    expect(html).toContain('aria-label="Revenue"');
    expect(html).toContain('Revenue: the values');
    expect(html).toContain('<td>Rp 200</td><td>Rp 90</td>');
    expect(html).toContain('data-highlight=""');
  });
  it('says so when there is no data', () => {
    expect(render({ label: 'Revenue', data: [] })).toContain('No data yet');
  });
});
