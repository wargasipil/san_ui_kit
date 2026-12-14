import { createElement } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { SanProvider } from '../../SanProvider';
import { quickButtonName, quickCountText, quickMove } from './logic';
import { QuickFilter } from './QuickFilter';

const values = ['active', 'done', 'all'];

describe('quickCountText', () => {
  it('groups the digits in the user language', () => {
    expect(quickCountText(1284, 'id')).toBe('1.284');
    expect(quickCountText(1284, 'en')).toBe('1,284');
    expect(quickCountText(0, 'en')).toBe('0');
  });
  it('shows nothing without a count', () => {
    expect(quickCountText(undefined, 'en')).toBe('');
    expect(quickCountText(Number.NaN, 'en')).toBe('');
  });
});

describe('quickMove', () => {
  it('moves on and back, wrapping around', () => {
    expect(quickMove(values, 'active', 'ArrowRight')).toBe('done');
    expect(quickMove(values, 'all', 'ArrowDown')).toBe('active');
    expect(quickMove(values, 'active', 'ArrowLeft')).toBe('all');
    expect(quickMove(values, 'done', 'ArrowUp')).toBe('active');
  });
  it('goes to the ends with Home and End, and ignores other keys', () => {
    expect(quickMove(values, 'done', 'Home')).toBe('active');
    expect(quickMove(values, 'done', 'End')).toBe('all');
    expect(quickMove(values, 'done', 'Enter')).toBeNull();
    expect(quickMove([], undefined, 'ArrowRight')).toBeNull();
  });
});

describe('quickButtonName', () => {
  it('names the group, the current item and its count', () => {
    expect(quickButtonName('Status', { value: 'act', label: 'Perlu tindakan' }, '5')).toBe('Status: Perlu tindakan, 5');
    expect(quickButtonName('Status', { value: 'all', label: 'Semua' }, '')).toBe('Status: Semua');
    expect(quickButtonName('Status', undefined, '')).toBe('Status');
  });
});

describe('QuickFilter', () => {
  const render = (phone?: 'chips' | 'button') =>
    renderToString(
      createElement(
        SanProvider,
        { lang: 'id', toaster: false, confirmHost: false },
        createElement(QuickFilter, {
          label: 'Status',
          phone,
          items: [
            { value: 'act', label: 'Perlu tindakan', count: 1284, tone: 'action' },
            { value: 'all', label: 'Semua' },
          ],
        }),
      ),
    ).replace(/<style[^>]*>.*?<\/style>/gs, '');

  it('renders one status button opening a dialog with phone="button"', () => {
    const html = render('button');
    expect(html).not.toContain('role="radiogroup"');
    expect(html).toMatch(/<button[^>]*data-testid="quick-filter-button"/);
    expect(html).toContain('aria-haspopup="dialog"');
    expect(html).toContain('aria-expanded="false"');
    expect(html).toContain('aria-label="Status: Perlu tindakan, 1.284"');
    expect(html).toMatch(/>Perlu tindakan<\/span> <span[^>]*data-tone="action"[^>]*>1.284</);
  });

  it('keeps the chip row with phone="chips"', () => {
    const html = render('chips');
    expect(html).toContain('role="radiogroup"');
    expect(html).not.toContain('quick-filter-button');
  });

  it('renders one radio group with the first chip selected by default', () => {
    const html = renderToString(
      createElement(
        SanProvider,
        { lang: 'id', toaster: false, confirmHost: false },
        createElement(QuickFilter, {
          label: 'Status',
          items: [
            { value: 'active', label: 'Aktif', count: 12 },
            { value: 'all', label: 'Semua' },
          ],
        }),
      ),
    ).replace(/<style[^>]*>.*?<\/style>/gs, '');
    expect(html).toContain('role="radiogroup"');
    expect(html).toContain('aria-label="Status"');
    expect(html.match(/aria-checked="true"/g)).toHaveLength(1);
    expect(html).toMatch(/data-testid="quick-active"[^>]*>Aktif<span[^>]*data-tone="plain"[^>]*>12</);
  });
});
