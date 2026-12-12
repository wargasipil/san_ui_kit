import { defineSlotRecipe } from '@chakra-ui/react';

// The looks of SearchInput, registered in the kit's system as
// `sanSearchInput`: Chakra's input with room for the search icon at its start.
export const searchInputRecipe = defineSlotRecipe({
  className: 'san-search-input',
  slots: ['root', 'icon', 'input'],
  base: {
    root: { position: 'relative', display: 'flex', alignItems: 'center', w: 'full', minW: '0' },
    icon: {
      position: 'absolute',
      insetStart: '3',
      display: 'flex',
      color: 'ink.muted',
      pointerEvents: 'none',
      zIndex: '1',
    },
    input: { flex: '1', minW: '0' },
  },
  variants: {
    size: {
      sm: { icon: { '& svg': { boxSize: '3.5' } }, input: { ps: '8' } },
      md: { icon: { '& svg': { boxSize: '4' } }, input: { ps: '9' } },
      lg: { icon: { '& svg': { boxSize: '4.5' } }, input: { ps: '10' } },
    },
  },
  defaultVariants: { size: 'md' },
});
