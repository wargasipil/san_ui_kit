import { defineSlotRecipe } from '@chakra-ui/react';

// The looks of TermsCheckbox, registered in the kit's system as
// `sanTermsCheckbox`: a row at least 44 px high with the box at the top of
// the sentence and brand links in it.
export const termsCheckboxRecipe = defineSlotRecipe({
  className: 'san-terms-checkbox',
  slots: ['root', 'control', 'label', 'link'],
  base: {
    root: { alignItems: 'flex-start', minH: '11', py: '1', gap: '2.5' },
    control: { mt: '0.5' },
    label: { textStyle: 'sm', fontWeight: 'normal', color: 'ink', lineHeight: '1.5' },
    link: { color: 'brand.fg', fontWeight: 'medium' },
  },
});
