import { defineSlotRecipe } from '@chakra-ui/react';

// The looks of WarningBar, registered in the kit's system as `sanWarningBar`.
// The bar takes the colour of its most urgent warning (`severity`): red when
// urgent, amber (the kit's orange, the status colour of a warning) when soon.
// Each line's icon takes its own warning's colour. On phones a warning's
// link sits under its text, with "+N more" on the same line at the right, so
// the text keeps the width and the bar stays compact; from `md` on both sit
// on the right of the line.

// The link and the toggle: a line high, with a 44 px touch target on phones
// that reaches over the bar's padding (the ::before), so the bar stays low.
const action = {
  position: 'relative',
  flexShrink: 0,
  color: 'ink',
  bg: 'transparent',
  cursor: 'pointer',
  rounded: 'sm',
  px: '1',
  minH: '7',
  display: 'inline-flex',
  alignItems: 'center',
  whiteSpace: 'nowrap',
  focusRing: 'outside',
  _before: { content: '""', position: 'absolute', insetInline: '0', insetBlock: { base: '-2', md: '0' } },
} as const;

export const warningBarRecipe = defineSlotRecipe({
  className: 'san-warning-bar',
  slots: ['root', 'list', 'line', 'icon', 'text', 'actions', 'link', 'toggle'],
  base: {
    root: {
      display: 'block',
      px: '3',
      py: '2',
      rounded: 'lg',
      borderWidth: '1px',
      borderColor: 'colorPalette.muted',
      bg: 'colorPalette.subtle',
      color: 'ink',
      textStyle: 'sm',
    },
    list: {
      flex: '1',
      minW: '0',
      display: 'flex',
      flexDirection: 'column',
      gap: { base: '2', md: '1.5' },
      listStyle: 'none',
      m: '0',
      p: '0',
    },
    line: {
      display: 'grid',
      gridTemplateColumns: { base: 'auto minmax(0, 1fr)', md: 'auto minmax(0, 1fr) auto' },
      alignItems: 'start',
      columnGap: '2',
      minH: '6',
    },
    icon: {
      mt: '0.5',
      boxSize: '4',
      display: 'inline-flex',
      '& svg': { width: '100%', height: '100%' },
      '&[data-severity=urgent]': { color: 'red.fg' },
      '&[data-severity=soon]': { color: 'orange.fg' },
    },
    text: { minW: '0', lineHeight: '1.5', alignSelf: 'center' },
    // The link and, on the last line, the toggle: under the text on phones
    // (the toggle pushed to the right), at the end of the line from md.
    actions: {
      gridColumn: { base: '2', md: '3' },
      display: 'flex',
      alignItems: 'center',
      columnGap: '3',
      ms: { base: '-1', md: '0' },
      mt: { base: '0.5', md: '-0.5' },
      mb: { base: '-1', md: '-0.5' },
    },
    link: {
      ...action,
      fontWeight: 'semibold',
      textDecoration: 'underline',
      textUnderlineOffset: '2px',
      textDecorationColor: 'colorPalette.fg',
      _hover: { textDecorationThickness: '2px' },
    },
    toggle: {
      ...action,
      ms: 'auto',
      gap: '1',
      fontWeight: 'medium',
      _hover: { textDecoration: 'underline' },
      '& svg': { boxSize: '3.5' },
    },
  },
  variants: {
    severity: {
      urgent: { root: { colorPalette: 'red' } },
      soon: { root: { colorPalette: 'orange' } },
    },
  },
  defaultVariants: { severity: 'soon' },
});
