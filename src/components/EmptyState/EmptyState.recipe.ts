import { defineSlotRecipe } from '@chakra-ui/react';

// The looks of EmptyState, registered in the kit's system as `sanEmptyState`.
export const emptyStateRecipe = defineSlotRecipe({
  className: 'san-empty-state',
  slots: ['root', 'indicator', 'title', 'description', 'actions'],
  base: {
    root: {
      width: 'full',
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      textAlign: 'center',
    },
    indicator: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: 'ink.muted',
      _icon: { boxSize: '1em' },
    },
    title: { fontWeight: 'semibold', color: 'ink' },
    description: { textStyle: 'sm', color: 'ink.muted', maxW: 'md' },
    actions: { display: 'flex', gap: '2', flexWrap: 'wrap', justifyContent: 'center' },
  },
  variants: {
    size: {
      sm: {
        root: { px: '4', py: '6', gap: '3' },
        indicator: { textStyle: '2xl' },
        title: { textStyle: 'md' },
      },
      md: {
        root: { px: '8', py: '12', gap: '4' },
        indicator: { textStyle: '4xl' },
        title: { textStyle: 'lg' },
      },
      lg: {
        root: { px: '12', py: '16', gap: '5' },
        indicator: { textStyle: '6xl' },
        title: { textStyle: 'xl' },
      },
    },
  },
  defaultVariants: { size: 'md' },
});
