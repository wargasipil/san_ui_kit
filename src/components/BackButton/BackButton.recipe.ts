import { defineRecipe } from '@chakra-ui/react';

// The looks of BackButton, registered in the kit's system as `sanBackButton`:
// Chakra's ghost icon button in brand indigo, a 44 px touch target on phones.
export const backButtonRecipe = defineRecipe({
  className: 'san-back-button',
  base: {
    color: 'brand.fg',
    minW: { base: '11', md: '9' },
    h: { base: '11', md: '9' },
    '& svg': { boxSize: '5' },
  },
});
