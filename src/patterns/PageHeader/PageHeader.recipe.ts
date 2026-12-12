import { defineSlotRecipe } from '@chakra-ui/react';

// The looks of PageHeader, registered in the kit's system as
// `sanPageHeader`. The root is a grid: on narrow screens every part stacks;
// from `md` on, the actions sit to the right of the title and description.
export const pageHeaderRecipe = defineSlotRecipe({
  className: 'san-page-header',
  slots: ['root', 'back', 'title', 'description', 'actions'],
  base: {
    root: {
      display: 'grid',
      gridTemplateColumns: { base: '1fr', md: 'minmax(0, 1fr) auto' },
      gridTemplateAreas: {
        base: '"back" "title" "description" "actions"',
        md: '"back back" "title actions" "description actions"',
      },
      columnGap: '4',
      mb: '6',
    },
    back: {
      gridArea: 'back',
      justifySelf: 'start',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '1.5',
      mb: '2',
      textStyle: 'sm',
      color: 'ink.muted',
      textDecoration: 'none',
      rounded: 'sm',
      focusRing: 'outside',
      _hover: { color: 'ink', textDecoration: 'underline' },
      _icon: { boxSize: '3.5' },
    },
    title: { gridArea: 'title', color: 'ink', fontWeight: 'semibold', m: '0' },
    description: { gridArea: 'description', color: 'ink.muted', mt: '1', textStyle: 'sm' },
    actions: {
      gridArea: 'actions',
      display: 'flex',
      flexWrap: 'wrap',
      gap: '2',
      alignSelf: 'start',
      justifySelf: { base: 'start', md: 'end' },
      mt: { base: '4', md: '0' },
      // Holding only content that phones hide (AppShell.PageActions, which
      // moves into the top bar there), the actions leave no gap on phones.
      '&:has(> [data-hide-below-md]:only-child)': { display: { base: 'none', md: 'flex' } },
    },
  },
  variants: {
    size: {
      sm: { title: { textStyle: 'xl' } },
      md: { title: { textStyle: '2xl' } },
      lg: { title: { textStyle: '3xl' } },
    },
  },
  defaultVariants: { size: 'md' },
});
