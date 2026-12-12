import { defineRecipe } from '@chakra-ui/react';

// The looks of SanIcon, registered in the kit's system as `sanIcon`. The sizes
// follow the kit's text sizes: an icon next to sm text is 16 px, next to md
// text 20 px, next to lg text 24 px; `inherit` is 1em of the text around it.
// The colour is the text colour (currentColor) unless a colour prop is given.
export const sanIconRecipe = defineRecipe({
  className: 'san-icon',
  base: {
    display: 'inline-block',
    flexShrink: 0,
    verticalAlign: 'middle',
    color: 'currentColor',
  },
  variants: {
    size: {
      inherit: { boxSize: '1em' },
      sm: { boxSize: '4' },
      md: { boxSize: '5' },
      lg: { boxSize: '6' },
    },
  },
  defaultVariants: { size: 'md' },
});
