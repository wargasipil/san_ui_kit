import type { SystemStyleObject } from '@chakra-ui/react';

// The phone's places for a page's actions (below md): the round button (FAB)
// of a list page and the bottom action bar of a child page. Both read the
// shell's CSS variables (the AppShell recipe sets them on the root).

// solidPressed is a darker brand for the hover and pressed states of the
// solid round buttons (the FAB, the bottom bar's menu button); white on it
// passes AA in both modes (AppShell.test.ts).
export const solidPressed = { base: 'brand.700', _dark: 'brand.600' };

export const phoneStyles = {
  fabSlot: { display: 'contents' },
  // The FAB: 56 px, round, solid brand, at the bottom right above the bottom
  // bar. It hides while DataTable's bulk bar is open (that bar takes the
  // place) and from md on (the main action sits in the page header there).
  fab: {
    display: { base: 'inline-flex', md: 'none' },
    position: 'fixed',
    right: '4',
    bottom: 'calc(var(--san-bottom-bar-height, 0px) + 1rem)',
    zIndex: 'sticky',
    boxSize: '14',
    minW: '14',
    rounded: 'full',
    bg: 'brand.solid',
    color: 'brand.contrast',
    shadow: 'lg',
    _hover: { bg: solidPressed },
    _active: { bg: solidPressed },
    '& svg': { width: '1.5rem', height: '1.5rem' },
    '[data-san-app-shell]:has([data-testid=bulk-bar]) &': { display: 'none' },
  },
  // The action bar of a child page: at most two buttons of equal width in
  // one row, fixed at the bottom, clear of the home indicator (safe area).
  actionBar: {
    display: { base: 'grid', md: 'none' },
    gridAutoFlow: 'column',
    gridAutoColumns: 'minmax(0, 1fr)',
    alignItems: 'center',
    gap: '3',
    position: 'fixed',
    insetInline: '0',
    bottom: '0',
    zIndex: 'sticky',
    h: 'var(--san-action-bar-height)',
    px: '4',
    pt: '3',
    pb: 'calc(0.75rem + env(safe-area-inset-bottom, 0px))',
    bg: 'surface',
    borderTopWidth: '1px',
    borderColor: 'border',
    '&[data-hidden]': { display: 'none' },
  },
  barButton: { h: '11', w: 'full', minW: '0', overflow: 'hidden' },
} satisfies Record<string, SystemStyleObject>;
