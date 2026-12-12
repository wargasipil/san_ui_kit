import { defineRecipe, defineSlotRecipe } from '@chakra-ui/react';

// The looks of the skeletons, registered in the kit's system:
//   sanSkeleton     one grey shape (a text line, a block, a circle), pulsing
//                   like Chakra's Skeleton, still when the user asks for less motion
//   sanLoadingArea  the box around a part's skeleton and its slow-connection line
// The grey is the kit's border token, so it follows light and dark mode.

export const sanSkeletonRecipe = defineRecipe({
  className: 'san-skeleton',
  base: {
    display: 'block',
    flexShrink: 0,
    bg: 'border',
    animation: 'pulse',
    animationDuration: '1.6s',
    _motionReduce: { animation: 'none' },
  },
  variants: {
    shape: {
      // line is one line of text: its height is the text's x-height band.
      line: { h: '0.75em', rounded: 'full', w: '100%', my: '0.35em' },
      block: { rounded: 'l2', w: '100%', h: '10' },
      circle: { rounded: 'full', boxSize: '10' },
      // pill stands in for a badge.
      pill: { rounded: 'full', h: '5', w: '16' },
    },
  },
  defaultVariants: { shape: 'line' },
});

export const loadingAreaRecipe = defineSlotRecipe({
  className: 'san-loading-area',
  slots: ['root', 'lines', 'note'],
  base: {
    root: { display: 'flex', flexDirection: 'column', gap: '3', minW: '0' },
    lines: { display: 'flex', flexDirection: 'column', gap: '1', minW: '0' },
    note: { textStyle: 'sm', color: 'ink.muted', textAlign: 'center', py: '2' },
  },
});
