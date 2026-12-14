import type { SystemStyleObject } from '@chakra-ui/react';

// The page around the cards: from `md` on the grouped section menu on the
// left and the section's cards on the right; on phones the grouped list of
// sections (no section open) or one section full screen with a back row.
// Root carries data-open when a section is open on phones (value not null).
export const navStyles = {
  root: {
    minW: '0',
    display: { base: 'block', md: 'grid' },
    gridTemplateColumns: { md: '11rem minmax(0, 1fr)', lg: '13.5rem minmax(0, 1fr)' },
    columnGap: { md: '5', lg: '5' },
    alignItems: 'start',
  },

  // The section menu (md and up): small uppercase group headings, items with
  // their icon; the current one filled in the brand's soft colour.
  menu: {
    display: { base: 'none', md: 'block' },
    position: 'sticky',
    top: 'calc(var(--san-top-bar-height, 0px) + 1rem)',
    alignSelf: 'start',
  },
  menuGroup: { '& + &': { mt: '4' } },
  menuHeading: {
    px: '2.5',
    pb: '1.5',
    textStyle: 'xs',
    fontWeight: 'semibold',
    letterSpacing: 'wider',
    textTransform: 'uppercase',
    color: 'ink.muted',
  },
  menuList: { listStyle: 'none', m: '0', p: '0', display: 'flex', flexDirection: 'column', gap: '0.5' },
  menuItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '2.5',
    w: 'full',
    minH: '8',
    px: '2.5',
    py: '1.5',
    rounded: 'md',
    textStyle: 'sm',
    textAlign: 'start',
    color: 'ink',
    bg: 'transparent',
    cursor: 'pointer',
    focusVisibleRing: 'inside',
    _hover: { bg: 'gray.subtle' },
    '& > svg': { boxSize: '4', flexShrink: 0, color: 'ink.muted' },
    '&[aria-current]': {
      bg: 'brand.subtle',
      color: 'brand.fg',
      fontWeight: 'semibold',
      '& > svg': { color: 'brand.fg' },
    },
  },
  menuLabel: { flex: '1', minW: '0', truncate: true },

  // The section's cards (md and up always; on phones while a section is open).
  content: {
    minW: '0',
    display: { base: 'none', md: 'flex' },
    flexDirection: 'column',
    gap: '4',
    '[data-open] > &': { display: 'flex' },
  },

  // The phone's back row over an open section: a back arrow and its title.
  back: {
    display: { base: 'flex', md: 'none' },
    alignItems: 'center',
    gap: '1',
    ms: '-2',
    mb: '-1',
  },
  backButton: {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxSize: '11',
    rounded: 'full',
    color: 'ink',
    bg: 'transparent',
    cursor: 'pointer',
    focusVisibleRing: 'inside',
    _hover: { bg: 'gray.subtle' },
    '& > svg': { boxSize: '5' },
  },
  backTitle: { m: '0', textStyle: 'lg', fontWeight: 'semibold', color: 'ink', minW: '0', truncate: true },

  // The phone's list of sections (no section open): white rounded groups
  // under their headings, each row the icon, the label, the current value
  // muted and a chevron.
  list: {
    display: { base: 'flex', md: 'none' },
    flexDirection: 'column',
    gap: '4',
    '[data-open] > &': { display: 'none' },
  },
  listGroup: { display: 'flex', flexDirection: 'column', gap: '2' },
  listHeading: {
    px: '1',
    textStyle: 'xs',
    fontWeight: 'semibold',
    letterSpacing: 'wider',
    textTransform: 'uppercase',
    color: 'ink.muted',
  },
  listBox: {
    listStyle: 'none',
    m: '0',
    p: '0',
    bg: 'surface',
    borderWidth: '1px',
    borderColor: 'border',
    rounded: 'xl',
    overflow: 'hidden',
    '& > li + li > button': { borderTopWidth: '1px', borderColor: 'border' },
  },
  listItem: {
    display: 'flex',
    alignItems: 'center',
    gap: '3',
    w: 'full',
    minH: '12',
    px: '4',
    py: '2.5',
    textAlign: 'start',
    textStyle: 'md',
    color: 'ink',
    bg: 'transparent',
    cursor: 'pointer',
    focusVisibleRing: 'inside',
    _active: { bg: 'gray.subtle' },
    '& > svg': { boxSize: '5', flexShrink: 0, color: 'ink.muted' },
    // The chevron at the end.
    '& > svg:last-child': { boxSize: '4' },
  },
  listLabel: { flex: '1', minW: '0', truncate: true },
  listSummary: {
    flexShrink: 1,
    minW: '0',
    maxW: '45%',
    truncate: true,
    textStyle: 'sm',
    color: 'ink.muted',
    fontVariantNumeric: 'tabular-nums',
  },
} satisfies Record<string, SystemStyleObject>;
