import type { SystemStyleObject } from '@chakra-ui/react';

// The looks of the statement on screen (the `sanStatement` recipe) from the
// md breakpoint on, and on paper. Guidelines section 5, "Financial
// statements", rule 1: the heading centred, accounts indented, a line above
// subtotals, a double underline under the final total, tabular figures right
// aligned. Phones get one column instead (styles/phone.ts, rule 7).

// Amount cells: tabular figures, right aligned, never wrapped.
const amount = {
  textAlign: 'end',
  whiteSpace: 'nowrap',
  fontVariantNumeric: 'tabular-nums',
  fontWeight: 'inherit',
  px: '3',
  py: '1.5',
  minW: '8.5rem',
} as const;

export const statementStyles = {
  root: {
    bg: 'surface',
    color: 'ink',
    borderWidth: '1px',
    borderColor: 'border',
    rounded: 'lg',
    py: { base: '4', md: '6' },
    px: { base: '0', md: '6' },
    textStyle: 'sm',
    minW: '0',
  },
  heading: { textAlign: 'center', mb: '5', px: '4' },
  company: { fontWeight: 'semibold', textStyle: 'md', m: '0' },
  title: { fontWeight: 'semibold', textStyle: 'md', m: '0' },
  period: { color: 'ink.muted', textStyle: 'xs', mt: '1' },
  scroll: {
    overflowX: 'auto',
    overscrollBehaviorX: 'contain',
    focusRing: 'inside',
    _print: { overflow: 'visible' },
  },
  table: { w: 'full', minW: '34rem', borderCollapse: 'separate', borderSpacing: '0' },
  headCell: {
    ...amount,
    fontWeight: 'semibold',
    borderBottomWidth: '1px',
    borderColor: 'ink',
    '&[data-label]': {
      textAlign: 'start',
      minW: { base: '10rem', md: '12rem' },
      position: 'sticky',
      insetInlineStart: '0',
      zIndex: '1',
      bg: 'surface',
    },
    '&[data-change]': { minW: '6rem' },
  },
  row: {
    '&[data-kind=section]': { fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 'wide' },
    '&[data-kind=group], &[data-kind=subtotal]': { fontWeight: 'semibold' },
    '&[data-kind=total]': { fontWeight: 'bold' },
    // Space above a section, a top-level group, and the final total.
    '&[data-kind=section] > *, &[data-kind=group][data-depth="0"] > *': { pt: '4' },
  },
  labelCell: {
    textAlign: 'start',
    fontWeight: 'inherit',
    py: '1.5',
    pe: '3',
    ps: { base: 'calc(1rem + var(--san-statement-depth, 0) * 1rem)', md: 'calc(0.5rem + var(--san-statement-depth, 0) * 1rem)' },
    minW: { base: '10rem', md: '12rem' },
    position: 'sticky',
    insetInlineStart: '0',
    zIndex: '1',
    bg: 'surface',
  },
  amountCell: {
    ...amount,
    // A subtotal has a line above its amounts; the final total a line
    // above and a double underline.
    '[data-kind=subtotal] > &, [data-kind=total] > &': { borderTopWidth: '1px', borderColor: 'ink' },
    '[data-kind=total] > &': { borderBottomWidth: '3px', borderBottomStyle: 'double' },
  },
  // compareLabel is the previous period's name before its amount
  // ("2025: "), shown only in the phone's compare line.
  compareLabel: { display: 'none' },
  amountButton: {
    font: 'inherit',
    color: 'inherit',
    bg: 'transparent',
    cursor: 'pointer',
    rounded: 'xs',
    textDecoration: 'underline',
    textDecorationStyle: 'dotted',
    textDecorationColor: 'ink.muted',
    textUnderlineOffset: '3px',
    focusRing: 'outside',
    _hover: { color: 'brand.fg', textDecorationColor: 'brand.fg' },
    _print: { textDecoration: 'none' },
  },
  changeCell: {
    ...amount,
    minW: '6rem',
    textStyle: 'xs',
    fontWeight: 'semibold',
    '& > span': { display: 'inline-flex', alignItems: 'center', gap: '0.5' },
    '& svg': { boxSize: '3.5' },
    '&[data-direction=up]': { color: 'green.fg' },
    '&[data-direction=down]': { color: 'red.fg' },
    '&[data-direction=flat]': { color: 'ink.muted' },
  },
  groupButton: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '1',
    ms: '-1',
    px: '1',
    font: 'inherit',
    color: 'inherit',
    textAlign: 'start',
    bg: 'transparent',
    cursor: 'pointer',
    rounded: 'sm',
    minH: { base: '11', md: '7' },
    focusRing: 'outside',
    '& svg': { boxSize: '4', color: 'ink.muted', transition: 'transform 0.15s' },
    '&[aria-expanded=false] svg': { transform: 'rotate(-90deg)' },
    _print: { cursor: 'auto', '& svg': { display: 'none' } },
  },
  check: {
    display: 'flex',
    alignItems: 'flex-start',
    gap: '1.5',
    mt: '3',
    mb: '0',
    px: { base: '4', md: '2' },
    textStyle: 'xs',
    fontWeight: 'semibold',
    '& svg': { boxSize: '4', flexShrink: 0, mt: '0.5' },
    '&[data-balanced=true]': { color: 'green.fg' },
    '&[data-balanced=false]': { color: 'red.fg' },
  },
} satisfies Record<string, SystemStyleObject>;

export type StatementStyleSlot = keyof typeof statementStyles;
