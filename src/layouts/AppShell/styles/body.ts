import type { SystemStyleObject } from '@chakra-ui/react';
import { phoneStyles, solidPressed } from './phone';

// The content side (main area, page widths, the page's actions) and the
// phone's bottom bar with its menu drawer. The phone's FAB and action bar
// are in phone.ts.

// A PageHeader with nothing left to show on phones inside a page whose title
// is in the top bar: no part but the title (and on a child page the back
// link), and actions holding only AppShell.PageActions (they move to the
// bars there). CSS :has() cannot nest, so the actions are checked apart.
const shownActions = ':not(:has(> [data-san-page-actions] > :not([data-hide-below-md])))';
const emptyTop = `&[data-title-bar]:not([data-child]) [data-san-page-header]:not(:has(> :not([data-san-page-title], [data-san-page-actions])))${shownActions}`;
const emptyChild = `&[data-title-bar][data-child] [data-san-page-header]:not(:has(> :not([data-san-page-title], [data-san-page-back], [data-san-page-actions])))${shownActions}`;
const hide = { mdDown: { display: 'none' } };

export const bodyStyles = {
  ...phoneStyles,
  // Main area and page widths. Spacing is a bit tighter on phones.
  main: {
    gridArea: 'main',
    minW: '0',
    px: { base: '4', md: '6' },
    pt: { base: '4', md: '6' },
    // Clear of the bottom bar (or the action bar) and of the FAB.
    pb: { base: 'calc(var(--san-bottom-bar-height) + 1rem + var(--san-fab-space, 0px))', md: '8' },
  },
  // The page's own parts keep their spacing (PageHeader has a margin below).
  // With the title in the phone's top bar, PageHeader.Title hides there (and
  // the back link on a child page: the top bar has the back arrow); a header
  // left with nothing to show collapses.
  page: {
    w: 'full',
    mx: 'auto',
    '&[data-title-bar] [data-san-page-title]': hide,
    '&[data-child] [data-san-page-back]': hide,
    [emptyTop]: hide,
    [emptyChild]: hide,
  } as SystemStyleObject,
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
  // The two side items share one fixed width, so the bar is symmetric; a
  // long label ends with an ellipsis (the full label is the item's title).
  bottomItem: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '0.5',
    justifySelf: 'center',
    w: '24',
    minW: '0',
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
  bottomLabel: { textStyle: 'xs', fontWeight: 'medium', maxW: 'full', truncate: true },
  // The menu button: solid brand with a white icon, no label; hover and
  // pressed only darken it (the one exception to one solid button per
  // screen).
  menuButton: {
    boxSize: '12',
    rounded: 'xl',
    bg: 'brand.solid',
    color: 'brand.contrast',
    _hover: { bg: solidPressed },
    _expanded: { bg: solidPressed },
    _active: { bg: solidPressed },
    '& svg': { width: '1.5rem', height: '1.5rem' },
  },

  // Menu drawer (a bottom sheet on phones).
  drawerContent: { bg: 'surface', roundedTop: '2xl', maxH: '85dvh', pb: 'env(safe-area-inset-bottom, 0px)' },
  drawerHandle: { w: '10', h: '1', rounded: 'full', bg: 'border.emphasized', mx: 'auto', mt: '2', mb: '1' },
  drawerSearch: { px: '4', pt: '2', pb: '2' },
  drawerBody: { px: '3', pb: '4', overflowY: 'auto' },
} satisfies Record<string, SystemStyleObject>;
