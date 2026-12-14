import type { SystemStyleObject } from '@chakra-ui/react';

// The page around the parts: the warning bar's place, the body (tabs and
// content) and a tab's panel: a white card (the surface colour, a thin border)
// next to the rail, with a title row (title, a small muted count, actions on
// the right). A FactList inside the card loses its own box, so the card holds
// no second card; tables inside stay open.
export const bodyStyles = {
  warnings: { mb: '4' },
  body: {
    display: { base: 'block', md: 'grid' },
    gridTemplateColumns: { md: '12rem minmax(0, 1fr)', lg: '13rem minmax(0, 1fr)' },
    columnGap: { md: '6', lg: '8' },
  },
  content: { minW: '0' },
  panel: {
    minW: '0',
    bg: 'surface',
    borderWidth: '1px',
    borderColor: 'border',
    rounded: 'lg',
    p: { base: '3', md: '4' },
    '& [data-scope=fact-list][data-part=root]': { borderWidth: '0', rounded: '0', bg: 'transparent' },
    '& [data-scope=fact-list][data-part=title]': { px: '0' },
    '& [data-scope=fact-list][data-part=list]': { px: '0' },
  },
  panelHeader: {
    display: 'flex',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    columnGap: '3',
    rowGap: '2',
    mb: '3',
    minH: '8',
  },
  panelHeading: { display: 'flex', alignItems: 'baseline', gap: '2', minW: '0' },
  panelTitle: { m: '0', textStyle: 'md', fontWeight: 'semibold', color: 'ink' },
  panelCount: { textStyle: 'xs', color: 'ink.muted', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' },
  panelActions: { display: 'flex', alignItems: 'center', gap: '2', flexWrap: 'wrap' },
  // A document's page (DetailPage.Document): the lines on the left, the
  // totals and info cards on the right; one column below lg.
  document: {
    display: 'grid',
    gridTemplateColumns: { base: 'minmax(0, 1fr)', lg: 'minmax(0, 1.7fr) minmax(17rem, 1fr)' },
    gap: '4',
    alignItems: 'start',
  },
  documentMain: { display: 'flex', flexDirection: 'column', gap: '4', minW: '0' },
  documentSide: { display: 'flex', flexDirection: 'column', gap: '4', minW: '0' },
} satisfies Record<string, SystemStyleObject>;
