import { defineSlotRecipe } from '@chakra-ui/react';

// The looks of FormAlert, registered in the kit's system as `sanFormAlert`:
// a soft box in the status palette (subtle background, muted border, the
// palette's fg colour for text and icon), so every status passes AA contrast
// in light and dark mode.
export const formAlertRecipe = defineSlotRecipe({
  className: 'san-form-alert',
  slots: ['root', 'indicator', 'content', 'title', 'description'],
  base: {
    root: {
      display: 'flex',
      alignItems: 'flex-start',
      gap: '2.5',
      px: '3.5',
      py: '3',
      rounded: 'l3',
      borderWidth: '1px',
      borderColor: 'colorPalette.muted',
      bg: 'colorPalette.subtle',
      color: 'colorPalette.fg',
      textStyle: 'sm',
      outline: 'none',
      _focusVisible: { focusRing: 'outside' },
    },
    indicator: { display: 'inline-flex', flexShrink: 0, mt: '0.5', '& svg': { boxSize: '4' } },
    content: { display: 'flex', flexDirection: 'column', gap: '0.5', minW: '0' },
    title: { fontWeight: 'semibold' },
    description: { lineHeight: '1.5' },
  },
  variants: {
    status: {
      error: { root: { colorPalette: 'red' } },
      warning: { root: { colorPalette: 'orange' } },
      success: { root: { colorPalette: 'green' } },
      info: { root: { colorPalette: 'blue' } },
    },
  },
  defaultVariants: { status: 'error' },
});
