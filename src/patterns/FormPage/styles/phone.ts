import type { SystemStyleObject } from '@chakra-ui/react';

// The phone form of FormPage (below `md`, guidelines section 6, "Creating
// things", rule 4): full screen over the app, Cancel and Save in its own top
// bar (as FormDialog's phone form), the sections as a sticky row of
// scrolling chips under it (as DetailPage's chips), and "Save and add
// another" as a full-width button at the end of the form.

// The top bar's height; the chips stick right under it.
const bar = '3.5rem';

export const phoneSlots = {
  bar: {
    position: 'fixed',
    top: '0',
    insetInline: '0',
    zIndex: 'docked',
    display: 'grid',
    gridTemplateColumns: '1fr auto 1fr',
    alignItems: 'center',
    gap: '2',
    h: bar,
    px: '2',
    bg: 'surface',
    borderBottomWidth: '1px',
    borderColor: 'border',
  },
  barTitle: { m: '0', textStyle: 'md', fontWeight: 'semibold', color: 'ink', textAlign: 'center', truncate: true },
  // The top bar's buttons keep the 44 px touch target (guidelines section 8).
  barButton: { minH: '11', minW: '11', px: '3', fontWeight: 'semibold' },
  chips: {
    position: 'sticky',
    // Sticky offsets inside a scroll container count from inside its padding,
    // and the root's top padding already clears the top bar.
    top: '0',
    zIndex: 'docked',
    mx: '-4',
    px: '4',
    py: '2',
    mb: '3',
    overflowX: 'auto',
    bg: 'page',
    scrollbarWidth: 'none',
    '&::-webkit-scrollbar': { display: 'none' },
  },
  chipList: { display: 'flex', gap: '2', w: 'max-content', listStyle: 'none', m: '0', p: '0' },
  chip: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '1',
    flexShrink: 0,
    minH: '11',
    px: '3.5',
    rounded: 'full',
    borderWidth: '1px',
    borderColor: 'border',
    bg: 'surface',
    color: 'ink',
    textStyle: 'sm',
    whiteSpace: 'nowrap',
    cursor: 'pointer',
    focusVisibleRing: 'outside',
    _disabled: { cursor: 'default', opacity: 1 },
    '&[aria-current]': { bg: 'brand.subtle', borderColor: 'brand.muted', color: 'brand.fg', fontWeight: 'semibold' },
    '&[data-errors]': { bg: 'red.subtle', borderColor: 'red.muted', color: 'red.fg' },
  },
  saveAndNew: { w: 'full', mt: '2' },
} satisfies Record<string, SystemStyleObject>;

// What changes in the page's own slots on phones.
export const phoneVariant = {
  root: {
    position: 'fixed',
    inset: '0',
    zIndex: 'modal',
    overflowY: 'auto',
    overscrollBehavior: 'contain',
    bg: 'page',
    pt: bar,
    px: '4',
    pb: 'calc(1.5rem + env(safe-area-inset-bottom, 0px))',
  },
  layout: { display: 'block' },
  section: { scrollMarginTop: 'calc(3.5rem + 4.25rem)' },
} satisfies Record<string, SystemStyleObject>;
