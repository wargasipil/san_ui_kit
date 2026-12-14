import type { SystemStyleObject } from '@chakra-ui/react';

// The long page of FormPage (from `md` on): the section list on the left,
// the section cards on the right (forms are about 720 px wide), and the save
// bar stuck to the bottom.
export const pageStyles = {
  root: { display: 'block', minW: '0' },
  // The fieldset that locks the form while it saves draws nothing itself.
  fields: { minW: '0', m: '0', p: '0', borderWidth: '0' },
  // Nav spans every row of column 1 (see nav); sections stack in column 2
  // with a margin each (no row gap, so the empty rows the nav spans take no room).
  layout: {
    display: 'grid',
    gridTemplateColumns: { base: 'minmax(0, 1fr)', md: '11rem minmax(0, 1fr)', lg: '13rem minmax(0, 45rem)' },
    columnGap: { md: '6', lg: '8' },
    alignItems: 'start',
    // A short form without the section list (FormPage.Nav left out) uses
    // the whole width: one column.
    '&:not(:has(> nav))': { gridTemplateColumns: 'minmax(0, 1fr)', '& > *': { gridColumn: '1' } },
  },

  // The section list: the rail of DetailPage's tabs (a thin line, the
  // current section lights its piece of the line in brand and turns brand
  // and bold, no fill), sticky under the top bar.
  nav: {
    gridColumn: '1',
    gridRow: '1 / span 100',
    position: 'sticky',
    top: 'calc(var(--san-top-bar-height, 0px) + 1rem)',
    alignSelf: 'start',
    borderInlineStartWidth: '1px',
    borderColor: 'border',
  },
  navList: { listStyle: 'none', m: '0', p: '0' },
  navItem: {
    position: 'relative',
    display: 'block',
    w: 'full',
    minH: '9',
    px: '3',
    py: '1.5',
    textStyle: 'sm',
    textAlign: 'start',
    color: 'ink',
    bg: 'transparent',
    cursor: 'pointer',
    focusVisibleRing: 'inside',
    _hover: { color: 'brand.fg' },
    _disabled: { cursor: 'default', opacity: 1 },
    _before: {
      content: '""',
      position: 'absolute',
      insetInlineStart: '-1px',
      top: '1',
      bottom: '1',
      w: '2px',
      rounded: 'full',
      bg: 'transparent',
    },
    '&[aria-current]': { color: 'brand.fg', fontWeight: 'semibold', _before: { bg: 'brand.solid' } },
    // A section with errors is red, also while it is the current one.
    '&[data-errors]': { color: 'red.fg', _hover: { color: 'red.fg' } },
    '&[data-errors][aria-current]': { _before: { bg: 'red.solid' } },
  },
  navOptional: { color: 'ink.muted', fontWeight: 'normal' },
  navErrors: { fontWeight: 'normal' },

  // A section: a card with its title.
  section: {
    gridColumn: { base: '1', md: '2' },
    mb: '4',
    p: { base: '4', md: '5' },
    bg: 'surface',
    borderWidth: '1px',
    borderColor: 'border',
    rounded: 'xl',
    minW: '0',
    scrollMarginTop: 'calc(var(--san-top-bar-height, 0px) + 1rem)',
  },
  sectionTitle: { m: '0', mb: '4', textStyle: 'md', fontWeight: 'semibold', color: 'ink', outline: 'none' },
  sectionOptional: { ms: '1.5', color: 'ink.muted', fontWeight: 'normal', textStyle: 'sm' },
  sectionBody: { display: 'flex', flexDirection: 'column', gap: '4', minW: '0' },

  // The save bar: stuck to the bottom of the page, across both columns.
  saveBar: {
    gridColumn: '1 / -1',
    position: 'sticky',
    bottom: '0',
    zIndex: 'docked',
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '3',
    mt: '2',
    py: '3',
    px: '4',
    bg: 'surface',
    borderTopWidth: '1px',
    borderColor: 'border',
  },
  status: { textStyle: 'sm', color: 'ink.muted', minW: '0' },
  // The summary (a total): its label muted, its value semibold with even digits.
  summary: { display: 'flex', alignItems: 'baseline', gap: '2', minW: '0', textStyle: 'sm' },
  summaryLabel: { color: 'ink.muted', minW: '0', truncate: true },
  summaryValue: { color: 'ink', fontWeight: 'semibold', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' },
  saveActions: { display: 'flex', alignItems: 'center', gap: '2', ms: 'auto' },
} satisfies Record<string, SystemStyleObject>;
