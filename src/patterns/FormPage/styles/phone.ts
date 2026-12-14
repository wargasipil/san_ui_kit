import type { SystemStyleObject } from '@chakra-ui/react';

// The phone form of FormPage (below `md`, guidelines section 6, "Creating
// things", rule 4): full screen over the app. Its top bar holds a back arrow
// (it cancels) and the title; the sections are a sticky row of scrolling
// chips under it (as DetailPage's chips); a bar stuck to the bottom holds an
// optional summary line ("Total 2 items  Rp 4.080.000") and at most two
// buttons of equal width: the outline one on the left, Save on the right.
// The same shape as FormDialog's phone form.
//
// CSS variable: --san-form-bar-height, the bottom bar's height, which the
// bar sets on the form while it is shown: the form keeps that much room at
// its end, so the last field is never under the bar.

// The top bar's height; the chips stick right under it.
const bar = '3.5rem';
const bottom = 'var(--san-form-bar-height, 0px)';

export const phoneSlots = {
  bar: {
    position: 'fixed',
    top: '0',
    insetInline: '0',
    zIndex: 'docked',
    display: 'flex',
    alignItems: 'center',
    gap: '1',
    h: bar,
    px: '1',
    bg: 'surface',
    borderBottomWidth: '1px',
    borderColor: 'border',
  },
  barTitle: { flex: '1', minW: '0', m: '0', pe: '3', textStyle: 'md', fontWeight: 'semibold', color: 'ink', truncate: true },
  // The back arrow keeps the 44 px touch target (guidelines section 8).
  barButton: { minH: '11', minW: '11', flexShrink: 0 },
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
  // The bottom bar: above the form (as the top bar), the summary line over
  // one row of buttons of equal width.
  actions: {
    position: 'fixed',
    bottom: '0',
    insetInline: '0',
    zIndex: 'docked',
    display: 'flex',
    flexDirection: 'column',
    gap: '2',
    px: '4',
    pt: '3',
    pb: 'calc(0.75rem + env(safe-area-inset-bottom, 0px))',
    bg: 'surface',
    borderTopWidth: '1px',
    borderColor: 'border',
  },
  actionsRow: { display: 'flex', gap: '3', '& > *': { flex: '1 1 0', minW: '0', minH: '11' } },
  // "Save and add another" when the bottom bar has no room left for it.
  saveAndNew: { w: 'full', mt: '2', minH: '11' },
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
    pb: `calc(${bottom} + 1.5rem)`,
    // A field scrolled into view (focus, a section chip) stops above the bottom bar.
    scrollPaddingBottom: bottom,
  },
  layout: { display: 'block' },
  section: { scrollMarginTop: 'calc(3.5rem + 4.25rem)' },
  // On phones the summary is its own line of the bottom bar: label left, value right.
  summary: { w: 'full', justifyContent: 'space-between' },
} satisfies Record<string, SystemStyleObject>;
