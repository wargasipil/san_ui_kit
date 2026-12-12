import type { SystemStyleObject } from '@chakra-ui/react';

// The content side (main area, page widths, the page's actions) and the
// phone's bottom bar with its menu drawer.
export const bodyStyles = {
  // Main area and page widths. Spacing is a bit tighter on phones.
  main: {
    gridArea: 'main',
    minW: '0',
    px: { base: '4', md: '6' },
    pt: { base: '4', md: '6' },
    pb: { base: 'calc(var(--san-bottom-bar-height) + 1rem)', md: '8' },
  },
  // The page's own parts keep their spacing (PageHeader has a margin below).
  page: { w: 'full', mx: 'auto' },
  // The page's actions where the page places them, from md on.
  pageActions: { display: { base: 'none', md: 'flex' }, alignItems: 'center', gap: '2' },

  // Bottom bar (phones): current page | menu | account.
  bottomBar: {
    display: { base: 'grid', md: 'none' },
    gridTemplateColumns: '1fr auto 1fr',
    alignItems: 'center',
    position: 'fixed',
    insetInline: '0',
    bottom: '0',
    zIndex: 'sticky',
    h: 'var(--san-bottom-bar-height)',
    pb: 'env(safe-area-inset-bottom, 0px)',
    px: '4',
    bg: 'surface',
    borderTopWidth: '1px',
    borderColor: 'border',
    '&[data-hidden]': { display: 'none' },
  },
  bottomItem: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.5',
    justifySelf: 'center',
    minW: '16',
    minH: '12',
    px: '2',
    rounded: 'md',
    color: 'ink.muted',
    bg: 'transparent',
    textDecoration: 'none',
    cursor: 'pointer',
    focusRing: 'outside',
    '&[data-current]': { color: 'brand.fg' },
    '&[data-current] > span': { fontWeight: 'semibold' },
    '& > svg': { width: '1.375rem', height: '1.375rem' },
  },
  bottomLabel: { textStyle: 'xs', fontWeight: 'medium', maxW: '24', truncate: true },
  // The menu button: soft brand (one solid button per screen is the page's).
  menuButton: {
    boxSize: '12',
    rounded: 'xl',
    bg: 'brand.subtle',
    color: 'brand.fg',
    _hover: { bg: 'brand.muted' },
    _expanded: { bg: 'brand.muted' },
    '& svg': { width: '1.5rem', height: '1.5rem' },
  },

  // Menu drawer (a bottom sheet on phones).
  drawerContent: { bg: 'surface', roundedTop: '2xl', maxH: '85dvh', pb: 'env(safe-area-inset-bottom, 0px)' },
  drawerHandle: { w: '10', h: '1', rounded: 'full', bg: 'border.emphasized', mx: 'auto', mt: '2', mb: '1' },
  drawerSearch: { px: '4', pt: '2', pb: '2' },
  drawerBody: { px: '3', pb: '4', overflowY: 'auto' },
} satisfies Record<string, SystemStyleObject>;
