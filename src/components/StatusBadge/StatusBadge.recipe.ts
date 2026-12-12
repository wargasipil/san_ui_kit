import { defineSlotRecipe } from '@chakra-ui/react';

// The looks of StatusBadge, registered in the kit's system as
// `sanStatusBadge`. The badge itself (colours per variant, sizes) comes from
// Chakra's badge recipe; this recipe adds the gap and the status dot.
export const statusBadgeRecipe = defineSlotRecipe({
  className: 'san-status-badge',
  slots: ['root', 'indicator', 'ping', 'dot'],
  base: {
    root: { gap: '1.5' },
    indicator: { position: 'relative', display: 'inline-flex', boxSize: '2', flexShrink: 0 },
    ping: {
      position: 'absolute',
      inset: '0',
      rounded: 'full',
      bg: 'colorPalette.solid',
      opacity: 0.6,
      animation: 'ping',
      '@media (prefers-reduced-motion: reduce)': { animation: 'none' },
    },
    dot: { position: 'relative', boxSize: '2', rounded: 'full', bg: 'colorPalette.solid' },
  },
  variants: {
    // quiet is set for the gray states: gray's solid is near black or white,
    // which reads as a strong state, so their dot is a mid gray.
    quiet: {
      true: { ping: { bg: 'gray.500' }, dot: { bg: 'gray.500' } },
      false: {},
    },
  },
  defaultVariants: { quiet: false },
});
