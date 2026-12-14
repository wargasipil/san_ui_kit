import { describe, expect, it } from 'vitest';
import {
  actionOf,
  afterSubmit,
  errorTotal,
  firstErrorSection,
  type FormPageSection,
  formPageLayout,
  formPagePhoneButtons,
  intentOf,
  orderSections,
  pickActive,
  removeSection,
  upsertSection,
} from './logic';
import { formPageTexts } from './texts';
import { en } from '../../i18n/en';
import { id } from '../../i18n/id';

const section = (sid: string, errors = 0, optional = false): FormPageSection => ({ id: sid, title: sid, optional, errors });

describe('the section registry', () => {
  it('adds sections in the order they register and updates one in place', () => {
    let list = upsertSection([], section('info'));
    list = upsertSection(list, section('units'));
    list = upsertSection(list, section('stock', 0, true));
    expect(list.map((s) => s.id)).toEqual(['info', 'units', 'stock']);
    const updated = upsertSection(list, section('units', 2));
    expect(updated.map((s) => [s.id, s.errors])).toEqual([
      ['info', 0],
      ['units', 2],
      ['stock', 0],
    ]);
  });
  it('returns the same list when nothing changed, so React skips the update', () => {
    const list = [section('info'), section('units', 1)];
    expect(upsertSection(list, section('units', 1))).toBe(list);
    expect(removeSection(list, 'nope')).toBe(list);
    expect(removeSection(list, 'info').map((s) => s.id)).toEqual(['units']);
  });
  it('orders sections by their place on the page', () => {
    const page = ['info', 'units', 'stock', 'labels'];
    const before = (a: string, b: string) => page.indexOf(a) < page.indexOf(b);
    const list = [section('info'), section('labels'), section('units')];
    expect(orderSections(list, before).map((s) => s.id)).toEqual(['info', 'units', 'labels']);
    const sorted = orderSections(list, before);
    expect(orderSections(sorted, before)).toBe(sorted);
  });
});

describe('errors', () => {
  const list = [section('info'), section('units', 1), section('stock', 0, true), section('labels', 3)];
  it('counts every answer the form waits for', () => {
    expect(errorTotal(list)).toBe(4);
    expect(errorTotal([section('info')])).toBe(0);
  });
  it('finds the first section with errors in page order', () => {
    expect(firstErrorSection(list)).toBe('units');
    expect(firstErrorSection([section('info')])).toBeUndefined();
  });
});

describe('pickActive (scroll-spy)', () => {
  const order = ['info', 'units', 'stock'];
  it('takes the first section in the reading band', () => {
    expect(pickActive(order, new Set(['units', 'stock']), 'info')).toBe('units');
  });
  it('keeps the current one between sections, and starts at the first', () => {
    expect(pickActive(order, new Set(), 'units')).toBe('units');
    expect(pickActive(order, new Set(), undefined)).toBe('info');
    expect(pickActive(order, new Set(), 'gone')).toBe('info');
  });
  it('takes the last section at the very bottom of the page', () => {
    expect(pickActive(order, new Set(['units']), 'units', true)).toBe('stock');
  });
});

describe('layout and saving', () => {
  it('is the phone form below md, or as forced', () => {
    expect(formPageLayout('auto', true)).toBe('phone');
    expect(formPageLayout('auto', false)).toBe('page');
    expect(formPageLayout(true, false)).toBe('phone');
    expect(formPageLayout(false, true)).toBe('page');
  });
  it('reads which button saved', () => {
    const button = (intent?: string) => {
      const b = { getAttribute: (n: string) => (n === 'data-intent' ? (intent ?? null) : null) };
      return b as unknown as Element;
    };
    expect(intentOf(button('saveAndNew'))).toBe('saveAndNew');
    expect(intentOf(button('save'))).toBe('save');
    expect(intentOf(button())).toBe('save');
    expect(intentOf(null)).toBe('save');
  });
  it('reads the secondary action and its value', () => {
    const button = (attrs: Record<string, string>) =>
      ({ getAttribute: (n: string) => attrs[n] ?? null }) as unknown as Element;
    const draft = button({ 'data-intent': 'secondary', 'data-action': 'draft' });
    expect(intentOf(draft)).toBe('secondary');
    expect(actionOf(draft)).toBe('draft');
    expect(actionOf(button({ 'data-intent': 'secondary' }))).toBe('secondary');
    expect(actionOf(button({ 'data-intent': 'saveAndNew' }))).toBe('saveAndNew');
    expect(actionOf(button({}))).toBe('save');
    expect(actionOf(null)).toBe('save');
  });
  it('says what happens after onSubmit', () => {
    const done = { status: 'done' } as const;
    expect(afterSubmit(done, false, 'save')).toBe('invalid');
    expect(afterSubmit(done, false, 'saveAndNew')).toBe('invalid');
    expect(afterSubmit(done, undefined, 'save')).toBe('saved');
    expect(afterSubmit(done, { id: 1 }, 'saveAndNew')).toBe('new');
    expect(afterSubmit(done, undefined, 'secondary')).toBe('saved');
    expect(afterSubmit({ status: 'failed', error: new Error('x') }, undefined, 'save')).toBe('failed');
    expect(afterSubmit({ status: 'skipped' }, undefined, 'save')).toBe('none');
  });
});

describe('formPagePhoneButtons', () => {
  it('puts Save alone in the bottom bar when there is nothing else', () => {
    expect(formPagePhoneButtons(false, false)).toEqual({ left: null, end: null });
  });
  it('puts the secondary action, else Save and add another, left of Save', () => {
    expect(formPagePhoneButtons(true, false)).toEqual({ left: 'secondary', end: null });
    expect(formPagePhoneButtons(false, true)).toEqual({ left: 'saveAndNew', end: null });
  });
  it('moves Save and add another to the end of the form when both are given', () => {
    expect(formPagePhoneButtons(true, true)).toEqual({ left: 'secondary', end: 'saveAndNew' });
  });
});

describe('texts', () => {
  it('has every text in both languages, with the error count in each', () => {
    for (const key of Object.values(formPageTexts)) {
      expect(en[key]).toBeTruthy();
      expect(id[key]).toBeTruthy();
    }
    expect(id['formPage.errors_one']).toBe('1 salah');
    expect(id['formPage.dirty']).toBe('Perubahan belum disimpan');
  });
});
