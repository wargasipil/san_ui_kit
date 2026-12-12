import { defineSlotRecipe } from '@chakra-ui/react';

// The looks of CodeInput, registered in the kit's system as `sanCodeInput`,
// on top of Chakra's pinInput: the boxes spread over the form's width (at
// least 44 px each, so they are easy to tap) with large tabular digits.
export const codeInputRecipe = defineSlotRecipe({
  className: 'san-code-input',
  slots: ['root', 'control', 'input'],
  base: {
    root: { w: 'full' },
    control: { display: 'flex', w: 'full', justifyContent: 'space-between', gap: '2' },
    input: {
      flex: '1',
      minW: '11',
      maxW: '14',
      px: '0',
      fontSize: 'xl',
      fontWeight: 'semibold',
      fontVariantNumeric: 'tabular-nums',
      bg: 'surface',
    },
  },
});
