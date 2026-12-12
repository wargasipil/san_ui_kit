import { defineRecipe } from '@chakra-ui/react';

// The looks of CountBadge, registered in the kit's system as `sanCountBadge`:
// a red pill (status red) with white tabular numbers, min 18 px high. The
// corner placement adds a 2 px ring in --san-badge-ring (the surface colour by
// default) so the pill stands out from the icon under it.
export const countBadgeRecipe = defineRecipe({
  className: 'san-count-badge',
  base: {
    display: 'inline-block',
    minW: '1.125rem',
    h: '1.125rem',
    px: '1',
    rounded: 'full',
    bg: 'red.solid',
    color: 'red.contrast',
    fontSize: '0.6875rem',
    fontWeight: 'bold',
    lineHeight: '1.125rem',
    textAlign: 'center',
    fontVariantNumeric: 'tabular-nums',
    pointerEvents: 'none',
    flexShrink: 0,
    '&::before': { content: 'attr(data-count)' },
  },
  variants: {
    placement: {
      inline: {},
      corner: {
        position: 'absolute',
        top: '0.5',
        insetEnd: '0.5',
        transform: 'translate(25%, -15%)',
        boxSizing: 'content-box',
        boxShadow: '0 0 0 2px var(--san-badge-ring, var(--chakra-colors-surface))',
      },
    },
  },
  defaultVariants: { placement: 'inline' },
});
