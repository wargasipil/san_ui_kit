import { defineSlotRecipe } from '@chakra-ui/react';
import { bodyStyles } from './styles/body';
import { navStyles } from './styles/nav';
import { topBarStyles } from './styles/topBar';

// The looks of AppShell, registered in the kit's system as `sanAppShell`.
// The slot styles live in styles/ by area (top bar, menu, body and bottom
// bar); this file joins them.
//
// From `md` (768 px) on, the root is a grid: the top bar across the top, the
// sidebar on the left and the main area. The sidebar shows icons only while
// collapsed (`data-collapsed`). Below `md` (phones) the sidebar is gone: a
// fixed bottom bar holds the current page, the menu button and the account,
// and the menu opens in a bottom drawer.
//
// CSS variables: --san-sidebar-width (AppShell.Root's sidebarWidth),
// --san-sidebar-collapsed-width, --san-top-bar-height (3.5rem, for parts
// that stick under the top bar) and --san-bottom-bar-height, which is 0px
// from `md` on and while the bottom bar is hidden (other parts, such as
// DataTable's bulk bar, keep clear of the bar with it). While a child page's
// action bar shows (data-action-bar), --san-action-bar-height is its height
// and --san-bottom-bar-height takes the same value, so those parts and the
// toasts sit above it. --san-fab-space is the room Main keeps for the FAB.

// The action bar: a 44 px button between 0.75rem paddings, plus the safe area.
const actionBarHeight = { base: 'calc(4.25rem + env(safe-area-inset-bottom, 0px))', md: '0px' };

const slots = {
  root: {
    '--san-sidebar-width': '15rem',
    '--san-sidebar-collapsed-width': '4rem',
    '--san-bottom-bar-height': { base: 'calc(4rem + env(safe-area-inset-bottom, 0px))', md: '0px' },
    '&[data-bottom-bar=hidden]': { '--san-bottom-bar-height': '0px' },
    '--san-action-bar-height': '0px',
    '&[data-action-bar]': { '--san-action-bar-height': actionBarHeight, '--san-bottom-bar-height': actionBarHeight },
    '--san-fab-space': '0px',
    '&:has([data-san-fab])': { '--san-fab-space': '4.5rem' },
    // The top bar's height: parts that stick under it (DetailPage) read it.
    '--san-top-bar-height': '3.5rem',
    display: 'grid',
    gridTemplateColumns: { base: 'minmax(0, 1fr)', md: 'auto minmax(0, 1fr)' },
    gridTemplateRows: 'auto 1fr',
    gridTemplateAreas: { base: '"top" "main"', md: '"top top" "sidebar main"' },
    minH: '100dvh',
    bg: 'page',
    color: 'ink',
  },
  ...topBarStyles,
  ...navStyles,
  ...bodyStyles,
};

type Slot = keyof typeof slots;

export const appShellRecipe = defineSlotRecipe({
  className: 'san-app-shell',
  slots: Object.keys(slots) as Slot[],
  base: slots,
});
