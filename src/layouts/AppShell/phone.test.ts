import { describe, expect, it } from 'vitest';
import { brand, brandSemantic } from '../../theme/colors';
import { contrastRatio } from '../../theme/contrast';
import type { AppShellAction } from './context';
import { hasActionBar, pageTitleText, phoneActionPlace, phoneActionSplit } from './phone';

// Where a page's actions go on phones, and the top bar's page title.

const act = (value: string, extra: Partial<AppShellAction> = {}): AppShellAction => ({ value, label: value, ...extra });

describe('phoneActionPlace', () => {
  it('gives a top-level page with a solid main action a FAB', () => {
    expect(phoneActionPlace({ child: false })).toBe('fab');
    expect(phoneActionPlace({ child: false, phone: 'auto' })).toBe('fab');
  });

  it('keeps a quiet main action in the top bar', () => {
    expect(phoneActionPlace({ child: false, quiet: true })).toBe('top');
    expect(phoneActionPlace({ child: true, quiet: true })).toBe('top');
  });

  it('gives a child page the bottom action bar', () => {
    expect(phoneActionPlace({ child: true })).toBe('bar');
    expect(phoneActionPlace({ child: true, hasMain: false })).toBe('bar');
  });

  it('keeps the "..." of a top-level page without a main action in the top bar', () => {
    expect(phoneActionPlace({ child: false, hasMain: false })).toBe('top');
  });

  it('takes an explicit place as it is', () => {
    expect(phoneActionPlace({ child: false, phone: 'top' })).toBe('top');
    expect(phoneActionPlace({ child: true, phone: 'fab' })).toBe('fab');
    expect(phoneActionPlace({ child: false, quiet: true, phone: 'bar' })).toBe('bar');
  });
});

describe('phoneActionSplit', () => {
  const main = act('save');
  const others = [act('print'), act('send')];
  const more = [act('archive', { destructive: true })];

  it('bar: the main action right, the first fast action left, the rest in "..."', () => {
    const s = phoneActionSplit({ main, others, more, place: 'bar' });
    expect(s.barMain).toBe(main);
    expect(s.barOther).toBe(others[0]);
    expect(s.menu.map((a) => a.value)).toEqual(['send', 'archive']);
    expect(s.top).toBeUndefined();
    expect(s.fab).toBeUndefined();
    expect(hasActionBar(s)).toBe(true);
  });

  it('bar with a single button: it takes the whole bar', () => {
    expect(phoneActionSplit({ others: [act('print')], place: 'bar' })).toEqual({
      barMain: undefined,
      barOther: act('print'),
      menu: [],
    });
    expect(hasActionBar(phoneActionSplit({ main, place: 'bar' }))).toBe(true);
  });

  it('bar without actions: no bar', () => {
    const s = phoneActionSplit({ more, place: 'bar' });
    expect(hasActionBar(s)).toBe(false);
    expect(s.menu).toEqual(more);
  });

  it('fab: the main action round, every other action in "..."', () => {
    const s = phoneActionSplit({ main, others, more, place: 'fab' });
    expect(s.fab).toBe(main);
    expect(s.menu.map((a) => a.value)).toEqual(['print', 'send', 'archive']);
    expect(hasActionBar(s)).toBe(false);
  });

  it('top: the main action an icon in the top bar, the others in "..."', () => {
    const s = phoneActionSplit({ main, others, more, place: 'top' });
    expect(s.top).toBe(main);
    expect(s.menu.map((a) => a.value)).toEqual(['print', 'send', 'archive']);
  });
});

describe('pageTitleText', () => {
  it('defaults to the current menu item label', () => {
    expect(pageTitleText({ label: 'Purchases' })).toBe('Purchases');
  });

  it('uses the page title when given', () => {
    expect(pageTitleText({ title: 'Purchase order', label: 'Purchases' })).toBe('Purchase order');
  });

  it('shows none for title={false}, an empty title or no label', () => {
    expect(pageTitleText({ title: false, label: 'Purchases' })).toBeUndefined();
    expect(pageTitleText({ title: '', label: 'Purchases' })).toBeUndefined();
    expect(pageTitleText({})).toBeUndefined();
  });

  it('shows none on the Account page unless given', () => {
    expect(pageTitleText({ account: true, label: 'Purchases' })).toBeUndefined();
    expect(pageTitleText({ account: true, title: 'Account' })).toBe('Account');
  });
});

describe('solid round buttons', () => {
  it('white passes AA on the brand solid and its pressed shades in both modes', () => {
    for (const bg of [...brandSemantic.solid, brand[700], brand[600]]) {
      expect(contrastRatio(brandSemantic.contrast[0], bg)).toBeGreaterThanOrEqual(4.5);
      expect(contrastRatio('#ffffff', bg)).toBeGreaterThanOrEqual(4.5);
    }
  });
});
