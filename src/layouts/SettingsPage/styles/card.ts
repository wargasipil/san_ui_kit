import type { SystemStyleObject } from '@chakra-ui/react';

// A section card and its rows. The card: the surface colour, a thin border,
// rounded like the detail page's cards; a title row (title, description,
// actions on the right). tone=danger: a red border and a red title. A row:
// from `md` on the label (bold) and its help (muted, small) on the left and
// the control on the right (two fifths to three), a thin line between rows;
// on phones the label above the control and the help under it.
export const cardStyles = {
  card: {
    minW: '0',
    bg: 'surface',
    borderWidth: '1px',
    borderColor: 'border',
    rounded: 'lg',
    px: '4',
    py: { base: '3.5', md: '4' },
    '&[data-tone=danger]': { borderColor: 'red.muted' },
  },
  cardHeader: {
    display: 'flex',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    columnGap: '3',
    rowGap: '2',
  },
  cardHeading: { flex: '1 1 14rem', minW: '0' },
  cardTitle: {
    m: '0',
    textStyle: 'md',
    fontWeight: 'semibold',
    color: 'ink',
    '[data-tone=danger] &': { color: 'red.fg' },
  },
  cardDescription: { m: '0', mt: '0.5', textStyle: 'sm', color: 'ink.muted' },
  cardActions: { display: 'flex', alignItems: 'center', gap: '2', flexWrap: 'wrap' },
  cardBody: {
    minW: '0',
    mt: '3',
    '&:empty': { display: 'none' },
    // A table inside stays open: no box of its own.
  },

  row: {
    display: 'grid',
    gridTemplateColumns: { base: 'minmax(0, 1fr)', md: 'minmax(0, 2fr) minmax(0, 3fr)' },
    gridTemplateAreas: { base: '"label" "control" "help" "error"', md: '"label control" "help control" ". error"' },
    columnGap: '6',
    alignItems: 'center',
    py: { base: '2', md: '3' },
    // From md on a thin line above every row (the first one under the
    // title); on phones the rows read as a form, without lines.
    borderTopWidth: { base: '0', md: '1px' },
    borderColor: 'border',
    _last: { pb: { base: '0', md: '0.5' } },
    // inline (a switch): on phones too the label and help on the left and
    // the control on the right.
    '&[data-inline]': {
      gridTemplateColumns: { base: 'minmax(0, 1fr) auto', md: 'minmax(0, 2fr) minmax(0, 3fr)' },
      gridTemplateAreas: { base: '"label control" "help control" "error error"', md: '"label control" "help control" ". error"' },
    },
  },
  rowLabel: {
    gridArea: 'label',
    textStyle: 'sm',
    fontWeight: 'semibold',
    color: 'ink',
    alignSelf: 'end',
    mb: { base: '1.5', md: '0' },
    '[data-inline] > &': { mb: '0' },
  },
  rowHelp: {
    gridArea: 'help',
    textStyle: 'xs',
    color: 'ink.muted',
    alignSelf: 'start',
    mt: { base: '1', md: '0.5' },
  },
  rowControl: {
    gridArea: 'control',
    minW: '0',
    display: 'flex',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: '2',
    '& > [data-scope=switch]': { minH: '6' },
  },
  rowError: { gridArea: 'error', textStyle: 'xs', color: 'red.fg', mt: '1' },
} satisfies Record<string, SystemStyleObject>;
