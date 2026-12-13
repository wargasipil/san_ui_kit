import { defineSlotRecipe } from '@chakra-ui/react';

// The looks of SummaryTiles, registered in the kit's system as
// `sanSummaryTiles`. Two tiles a row on phones; from `md` on the tiles share
// the row (2 to 4 of them). `tone` colours one tile that needs attention
// (amber `warning`, red `danger`) or reads as good (green).
export const summaryTilesRecipe = defineSlotRecipe({
  className: 'san-summary-tiles',
  slots: ['root', 'tile', 'label', 'valueRow', 'value', 'unit', 'context', 'chart', 'sparkline'],
  base: {
    root: {
      display: 'grid',
      gridTemplateColumns: { base: 'repeat(2, minmax(0, 1fr))', md: 'repeat(auto-fit, minmax(9rem, 1fr))' },
      gap: '3',
      fontVariantNumeric: 'tabular-nums',
    },
    tile: {
      display: 'flex',
      flexDirection: 'column',
      minW: '0',
      p: { base: '3', md: '4' },
      rounded: 'lg',
      borderWidth: '1px',
      borderColor: 'border',
      bg: 'surface',
      '&[data-tone=warning]': { bg: 'orange.subtle', borderColor: 'orange.muted' },
      '&[data-tone=danger]': { bg: 'red.subtle', borderColor: 'red.muted' },
      '&[data-tone=good]': { bg: 'green.subtle', borderColor: 'green.muted' },
    },
    label: { textStyle: 'sm', color: 'ink.muted' },
    valueRow: { display: 'flex', alignItems: 'baseline', gap: '1', mt: '1', minW: '0' },
    value: {
      textStyle: { base: 'xl', md: '2xl' },
      fontWeight: 'semibold',
      color: 'ink',
      lineHeight: 'short',
      truncate: true,
      '[data-tone=warning] &': { color: 'orange.fg' },
      '[data-tone=danger] &': { color: 'red.fg' },
      '[data-tone=good] &': { color: 'green.fg' },
    },
    unit: { textStyle: 'sm', color: 'ink.muted' },
    context: { textStyle: 'xs', color: 'ink.muted', mt: '1' },
    chart: { mt: 'auto', pt: '2', color: 'brand.fg' },
    sparkline: { display: 'block', w: 'full', h: '8', overflow: 'visible' },
  },
});
