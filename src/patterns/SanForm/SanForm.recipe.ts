import { defineSlotRecipe } from '@chakra-ui/react';

// The looks of SanForm, registered in the kit's system as `sanForm`. The
// fieldset that locks the fields while the form submits draws nothing of its
// own; it stacks the form's parts with the kit's field spacing.
export const sanFormRecipe = defineSlotRecipe({
  className: 'san-form',
  slots: ['form', 'fieldset'],
  base: {
    form: { minW: '0' },
    fieldset: {
      display: 'flex',
      flexDirection: 'column',
      gap: '4',
      minW: '0',
      m: '0',
      p: '0',
      borderWidth: '0',
    },
  },
});
