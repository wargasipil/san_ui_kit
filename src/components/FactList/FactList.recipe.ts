import { defineSlotRecipe } from '@chakra-ui/react';

// The looks of FactList, registered in the kit's system as `sanFactList`: a
// box with an optional title and one row per fact, the label muted on the
// left and the value on the right (`align="start"` puts it next to the label).
export const factListRecipe = defineSlotRecipe({
  className: 'san-fact-list',
  slots: ['root', 'title', 'list', 'row', 'label', 'value'],
  base: {
    root: { rounded: 'lg', borderWidth: '1px', borderColor: 'border', bg: 'surface', minW: '0' },
    title: {
      px: '4',
      py: '2.5',
      textStyle: 'sm',
      fontWeight: 'semibold',
      color: 'ink',
      borderBottomWidth: '1px',
      borderColor: 'border',
      m: '0',
    },
    list: { m: '0', px: '4', py: '1' },
    row: {
      display: 'grid',
      gap: '3',
      alignItems: 'baseline',
      py: '2',
      textStyle: 'sm',
      '&:not(:last-of-type)': { borderBottomWidth: '1px', borderColor: 'border.muted' },
    },
    label: { color: 'ink.muted', m: '0' },
    value: { color: 'ink', m: '0', minW: '0', overflowWrap: 'anywhere', fontVariantNumeric: 'tabular-nums' },
  },
  variants: {
    align: {
      end: { row: { gridTemplateColumns: 'minmax(0, 1fr) auto' }, value: { textAlign: 'end' } },
      start: { row: { gridTemplateColumns: 'minmax(8rem, 2fr) minmax(0, 3fr)' }, value: { textAlign: 'start' } },
    },
  },
  defaultVariants: { align: 'end' },
});
