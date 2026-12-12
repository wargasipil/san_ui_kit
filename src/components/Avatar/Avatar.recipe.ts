import { defineRecipe } from '@chakra-ui/react';

// The looks of Avatar, registered in the kit's system as `sanAvatar`: a
// circle in the soft brand colour with the person icon in brand indigo.
export const avatarRecipe = defineRecipe({
  className: 'san-avatar',
  base: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    rounded: 'full',
    bg: 'brand.subtle',
    color: 'brand.fg',
    overflow: 'hidden',
    '& img': { w: 'full', h: 'full', objectFit: 'cover' },
  },
  variants: {
    size: {
      sm: { boxSize: '8', '& svg': { boxSize: '4.5' } },
      md: { boxSize: '10', '& svg': { boxSize: '5' } },
      lg: { boxSize: '14', '& svg': { boxSize: '7' } },
    },
  },
  defaultVariants: { size: 'sm' },
});
