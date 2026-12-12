import { defineSlotRecipe } from '@chakra-ui/react';

// The looks of Stat, registered in the kit's system as `sanStat`.
export const statRecipe = defineSlotRecipe({
  className: 'san-stat',
  slots: ['root', 'label', 'valueRow', 'value', 'unit', 'footer', 'delta', 'help', 'skeleton'],
  base: {
    root: {
      borderWidth: '1px',
      borderColor: 'border',
      rounded: 'lg',
      bg: 'surface',
      fontVariantNumeric: 'tabular-nums',
    },
    label: { color: 'ink.muted' },
    valueRow: { display: 'flex', alignItems: 'baseline', gap: '1', mt: '1' },
    value: { fontWeight: 'semibold', color: 'ink', lineHeight: 'short' },
    unit: { color: 'ink.muted' },
    footer: { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '2', mt: '1.5' },
    delta: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '1',
      px: '1.5',
      minH: '5',
      rounded: 'l2',
      textStyle: 'xs',
      fontWeight: 'medium',
      whiteSpace: 'nowrap',
      bg: 'colorPalette.subtle',
      color: 'colorPalette.fg',
    },
    help: { textStyle: 'xs', color: 'ink.muted' },
    skeleton: { gap: '1', mt: '1' },
  },
  variants: {
    size: {
      sm: { root: { p: '3' }, label: { textStyle: 'xs' }, value: { textStyle: 'xl' }, unit: { textStyle: 'xs' } },
      md: { root: { p: '4' }, label: { textStyle: 'sm' }, value: { textStyle: '2xl' }, unit: { textStyle: 'sm' } },
      lg: { root: { p: '5' }, label: { textStyle: 'md' }, value: { textStyle: '3xl' }, unit: { textStyle: 'md' } },
    },
    // tone colours the change: good green, bad red, neutral gray.
    tone: {
      good: { delta: { colorPalette: 'green' } },
      bad: { delta: { colorPalette: 'red' } },
      neutral: { delta: { colorPalette: 'gray' } },
    },
  },
  defaultVariants: { size: 'md', tone: 'neutral' },
});
