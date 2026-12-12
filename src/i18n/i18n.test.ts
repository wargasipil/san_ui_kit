import { describe, expect, it } from 'vitest';
import { en } from './en';
import { id } from './id';
import { defineMessages, fill, kitDictionaries, mergeMessages, plural, translate } from './translate';

const placeholders = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

describe('kit texts', () => {
  it('en and id have exactly the same keys', () => {
    expect(Object.keys(id).sort()).toEqual(Object.keys(en).sort());
  });
  it('no text is empty', () => {
    for (const d of [en, id]) for (const v of Object.values(d)) expect(v.trim()).not.toBe('');
  });
  it('each key uses the same placeholders in both languages', () => {
    for (const k of Object.keys(en) as (keyof typeof en)[]) {
      expect(placeholders(id[k]), k).toEqual(placeholders(en[k]));
    }
  });
});

describe('translate', () => {
  it('fills placeholders and leaves unknown ones', () => {
    expect(fill('{a} and {b}', { a: 1 })).toBe('1 and {b}');
  });
  it('falls back to English, then to the key', () => {
    const d = mergeMessages({ en: { only: 'Only English' }, id: {} });
    expect(translate(d, 'id', 'only')).toBe('Only English');
    expect(translate(d, 'id', 'missing.key')).toBe('missing.key');
  });
  it('picks the _one form for 1', () => {
    expect(plural(kitDictionaries, 'en', 'table.deleteSelectedTitle', 1)).toBe('Delete 1 row?');
    expect(plural(kitDictionaries, 'en', 'table.deleteSelectedTitle', 3)).toBe('Delete 3 rows?');
    expect(plural(kitDictionaries, 'id', 'table.deleteSelectedTitle', 3)).toBe('Hapus 3 baris?');
  });
  it('lets an app add texts and reword kit texts', () => {
    const app = defineMessages({ 'app.hello': 'Hello {name}', 'confirm.cancel': 'Never mind' }, {
      'app.hello': 'Halo {name}',
      'confirm.cancel': 'Tidak jadi',
    });
    const d = mergeMessages({ en, id }, app);
    expect(translate(d, 'id', 'app.hello', { name: 'Budi' })).toBe('Halo Budi');
    expect(translate(d, 'en', 'confirm.cancel')).toBe('Never mind');
    expect(translate(d, 'en', 'confirm.confirm')).toBe('Confirm');
  });
});
