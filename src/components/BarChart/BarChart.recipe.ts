import { defineSlotRecipe } from '@chakra-ui/react';

// The looks of BarChart, registered in the kit's system as `sanBarChart`.
// The SVG shapes paint with currentColor, so each slot sets `color` from
// tokens only: bars in the brand's soft colour, the highlighted bar solid
// brand, the compare line dashed muted grey, the second line solid brand,
// labels and ticks small and muted, gridlines in the border colour.
export const barChartRecipe = defineSlotRecipe({
  className: 'san-bar-chart',
  slots: [
    'root',
    'legend',
    'legendItem',
    'swatch',
    'plot',
    'bar',
    'barHighlight',
    'compare',
    'line',
    'grid',
    'tick',
    'xLabel',
    'empty',
    'skeleton',
    'skeletonBar',
  ],
  base: {
    root: { position: 'relative', display: 'flex', flexDirection: 'column', gap: '2', minW: '0', w: 'full' },
    legend: {
      display: 'flex',
      flexWrap: 'wrap',
      justifyContent: 'flex-end',
      columnGap: '4',
      rowGap: '1',
      textStyle: 'xs',
      color: 'ink.muted',
    },
    legendItem: { display: 'inline-flex', alignItems: 'center', gap: '1.5' },
    swatch: {
      display: 'inline-block',
      flexShrink: 0,
      '&[data-kind=bar]': { w: '2.5', h: '2.5', rounded: 'xs', bg: 'brand.muted' },
      '&[data-kind=compare]': { w: '4', h: '0', borderTopWidth: '2px', borderStyle: 'dashed', borderColor: 'gray.400' },
      '&[data-kind=line]': { w: '4', h: '0', borderTopWidth: '2px', borderStyle: 'solid', borderColor: 'brand.solid' },
    },
    plot: { display: 'block', w: 'full', overflow: 'visible' },
    bar: { color: 'brand.muted' },
    barHighlight: { color: 'brand.solid' },
    compare: { color: 'gray.400', _dark: { color: 'gray.500' } },
    line: { color: 'brand.solid' },
    grid: { color: 'border' },
    tick: { color: 'ink.muted', fontSize: '11px', fontVariantNumeric: 'tabular-nums' },
    xLabel: { color: 'ink.muted', fontSize: '11px' },
    empty: {
      position: 'absolute',
      inset: '0',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      textStyle: 'sm',
      color: 'ink.muted',
    },
    skeleton: { display: 'flex', alignItems: 'flex-end', justifyContent: 'space-around', gap: '2', w: 'full' },
    skeletonBar: { flex: '1', maxW: '8', roundedTop: 'sm', roundedBottom: '0' },
  },
});
