import { describe, expect, it } from 'vitest';
import { brand, brandSemantic, brandSolidDark, chart, chartColors, gray, surfaces } from './colors';
import { contrastRatio, parseHex } from './contrast';

describe('contrastRatio', () => {
  it('matches known WCAG values', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5);
    expect(contrastRatio('#ffffff', '#ffffff')).toBeCloseTo(1, 5);
    expect(parseHex('#abc')).toEqual([0xaa, 0xbb, 0xcc]);
  });
});

describe('brand', () => {
  it('uses the indigo scale', () => {
    expect(brand[400]).toBe('#818cf8');
    expect(brand[500]).toBe('#6366f1');
    expect(brand[600]).toBe('#4f46e5');
    expect(Object.keys(brand)).toHaveLength(11);
  });

  it('white on the light solid passes AA (4.5:1)', () => {
    const [light] = brandSemantic.solid;
    expect(light).toBe('#4f46e5');
    expect(contrastRatio(brandSemantic.contrast[0], light)).toBeGreaterThanOrEqual(4.5);
  });

  it('white on the dark solid passes AA (4.5:1)', () => {
    const [, dark] = brandSemantic.solid;
    expect(dark).toBe(brandSolidDark);
    expect(contrastRatio(brandSemantic.contrast[1], dark)).toBeGreaterThanOrEqual(4.5);
  });

  it('indigo 500 itself would fail, which is why the dark solid differs', () => {
    expect(contrastRatio('#ffffff', brand[500])).toBeLessThan(4.5);
  });

  it('brand text passes AA on the page, the surface and its subtle fill', () => {
    for (const mode of [0, 1] as const) {
      const fg = brandSemantic.fg[mode];
      expect(contrastRatio(fg, surfaces.page[mode])).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(fg, surfaces.surface[mode])).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio(fg, brandSemantic.subtle[mode])).toBeGreaterThanOrEqual(4.5);
    }
  });
});

describe('surfaces', () => {
  it('ink and muted text pass AA on page and surface in both modes', () => {
    for (const mode of [0, 1] as const) {
      for (const bg of [surfaces.page[mode], surfaces.surface[mode]]) {
        expect(contrastRatio(surfaces.ink[mode], bg)).toBeGreaterThanOrEqual(7);
        expect(contrastRatio(surfaces.muted[mode], bg)).toBeGreaterThanOrEqual(4.5);
        expect(contrastRatio(surfaces.error[mode], bg)).toBeGreaterThanOrEqual(4.5);
      }
    }
  });
  it('gray is zinc', () => {
    expect(gray[500]).toBe('#71717a');
    expect(gray[950]).toBe('#09090b');
  });
});

describe('chart colours', () => {
  it('has eight slots with brand indigo first and teal seventh', () => {
    expect(chartColors('light')).toHaveLength(8);
    expect(chartColors('light')[0]).toBe('#4f46e5');
    expect(chartColors('dark')[0]).toBe('#818cf8');
    expect(chartColors('light')[6]).toBe('#0f8a83');
    expect(chartColors('dark')[6]).toBe('#2bb3a9');
    expect(chartColors('dark')[1]).toBe(chart[2][1]);
  });
  it('are distinct within a mode', () => {
    for (const mode of ['light', 'dark'] as const) {
      expect(new Set(chartColors(mode)).size).toBe(8);
    }
  });
});
