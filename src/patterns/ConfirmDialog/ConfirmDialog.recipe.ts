import { defineSlotRecipe } from '@chakra-ui/react';

// The looks of ConfirmDialog, registered in the kit's system as
// `sanConfirmDialog`. The dialog itself is Chakra's Dialog; this recipe sets
// the message colour and the confirm button's palette.
export const confirmDialogRecipe = defineSlotRecipe({
  className: 'san-confirm-dialog',
  slots: ['description', 'confirm'],
  base: {
    description: { color: 'ink.muted' },
    confirm: { colorPalette: 'brand' },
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
