import { defineSlotRecipe } from '@chakra-ui/react';

// The looks of ConfirmDialog, registered in the kit's system as
// `sanConfirmDialog`. The dialog itself is Chakra's Dialog; this recipe sets
// the message colour and the confirm button's palette.
export const confirmDialogRecipe = defineSlotRecipe({
  className: 'san-confirm-dialog',
  slots: ['description', 'confirm', 'typeField', 'typeLabel', 'typeInput'],
  base: {
    description: { color: 'ink.muted' },
    confirm: { colorPalette: 'brand' },
    // Type-to-confirm (confirmText): the line naming the text, then the field.
    typeField: { display: 'flex', flexDirection: 'column', gap: '1.5', mt: '4' },
    typeLabel: { textStyle: 'sm', color: 'ink', '& strong': { fontWeight: 'semibold' } },
    typeInput: {},
  },
  variants: {
    // destructive paints the confirm button red.
    destructive: {
      true: { confirm: { colorPalette: 'red' } },
      false: {},
    },
  },
  defaultVariants: { destructive: false },
});
