import { describe, expect, it } from 'vitest';
import { kitMessages } from '../../i18n/translate';
import { fillParts } from './fillParts';

describe('fillParts', () => {
  const link = (name: string) => ({ link: name });

  it('puts the values where the placeholders are, in each language', () => {
    const values = { terms: link('terms'), privacy: link('privacy') };
    expect(fillParts(kitMessages.en['terms.agree'], values)).toEqual([
      'I agree to the ',
      { link: 'terms' },
      ' and ',
      { link: 'privacy' },
    ]);
    expect(fillParts(kitMessages.id['terms.agree'], values)).toEqual([
      'Saya setuju dengan ',
      { link: 'terms' },
      ' dan ',
      { link: 'privacy' },
    ]);
  });

  it('keeps unknown placeholders and the text around them', () => {
    expect(fillParts('{a} and {b}.', { a: 1 })).toEqual([1, ' and {b}.']);
    expect(fillParts('no placeholders', {})).toEqual(['no placeholders']);
  });
});
