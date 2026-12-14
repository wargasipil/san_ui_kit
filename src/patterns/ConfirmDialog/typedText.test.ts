import { describe, expect, it } from 'vitest';
import { en } from '../../i18n/en';
import { id } from '../../i18n/id';
import { splitAround, typedMatches } from './typedText';

// Type-to-confirm (ConfirmDialog's confirmText): when the typed text unlocks
// the confirm button, and how the label shows the text to type.

describe('typedMatches', () => {
  it('matches the exact text, ignoring spaces around either side', () => {
    expect(typedMatches('Apotek Sehat', 'Apotek Sehat')).toBe(true);
    expect(typedMatches('  Apotek Sehat ', 'Apotek Sehat')).toBe(true);
    expect(typedMatches('Apotek Sehat', ' Apotek Sehat ')).toBe(true);
  });
  it('counts case and inner spaces', () => {
    expect(typedMatches('apotek sehat', 'Apotek Sehat')).toBe(false);
    expect(typedMatches('Apotek  Sehat', 'Apotek Sehat')).toBe(false);
    expect(typedMatches('Apotek', 'Apotek Sehat')).toBe(false);
    expect(typedMatches('', 'Apotek Sehat')).toBe(false);
  });
  it('never unlocks with an empty text to type', () => {
    expect(typedMatches('', '')).toBe(false);
    expect(typedMatches(' ', '  ')).toBe(false);
  });
});

describe('splitAround', () => {
  it('cuts the label around {text}', () => {
    expect(splitAround(en['confirm.typeLabel'])).toEqual(['Type ', ' to continue']);
    expect(splitAround(id['confirm.typeLabel'])).toEqual(['Ketik ', ' untuk melanjutkan']);
  });
  it('keeps a label without the placeholder whole', () => {
    expect(splitAround('Type the name')).toEqual(['Type the name', '']);
  });
});
