import type { SystemStyleObject } from '@chakra-ui/react';

// The top bar of AppShell. Desktop: brand, search | bell, switches, account.
// Phone: back or app icon, bell | search, the page's main action, "...".
// Every icon in the bar is brand indigo (brand.fg).
export const topBarStyles = {
  topBar: {
    gridArea: 'top',
    position: 'sticky',
    top: '0',
    zIndex: 'sticky',
    display: 'flex',
    alignItems: 'center',
    gap: { base: '1', md: '2' },
    h: '14',
    px: { base: '2', md: '4' },
    bg: 'surface',
    borderBottomWidth: '1px',
    borderColor: 'border',
    // CountBadge's ring takes the bar's colour.
    '--san-badge-ring': 'var(--chakra-colors-surface)',
  },
  brand: {
    order: 0,
    display: 'inline-flex',
    alignItems: 'center',
    gap: '2.5',
    minW: '0',
    minH: { base: '11', md: 'auto' },
    px: { base: '1.5', md: '0' },
    color: 'ink',
    textDecoration: 'none',
    rounded: 'md',
    focusRing: 'outside',
    // On a child page the back arrow takes the brand's place on phones.
    '&[data-child]': { display: { base: 'none', md: 'inline-flex' } },
  },
  brandIcon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxSize: '7',
    flexShrink: 0,
    '& > *': { maxW: '100%', maxH: '100%' },
  },
  // Phones show the app icon only; the page names itself in its content.
  brandName: { srOnly: { base: true, md: false }, fontWeight: 'semibold', textStyle: 'md', truncate: true },
  back: { order: 0, display: { base: 'inline-flex', md: 'none' } },
  topBarSearch: { order: { base: 3, md: 1 }, display: 'flex', alignItems: 'center', minW: '0' },
  topBarSpacer: { order: 2, flex: '1' },
  topBarNotifications: { order: { base: 1, md: 3 }, display: 'flex', alignItems: 'center' },
  topBarActions: {
    order: 4,
    display: { base: 'none', md: 'flex' },
    alignItems: 'center',
    gap: '1',
    '& button': { color: 'brand.fg' },
  },
  pageActionsSlot: { order: 5, display: { base: 'flex', md: 'none' }, alignItems: 'center', gap: '1' },
  topAccount: { order: 6, display: { base: 'none', md: 'inline-flex' }, ms: '1' },
  // Icon buttons in the bars: brand coloured, 44 px touch targets on phones.
  iconButton: { color: 'brand.fg', minW: { base: '11', md: '9' }, h: { base: '11', md: '9' } },
  // The page's main action: the screen's one solid brand button.
  mainAction: {
    colorPalette: 'brand',
    minW: { base: '11', md: 'auto' },
    h: { base: '11', md: '9' },
    rounded: { base: 'lg', md: 'md' },
  },

  // Search: a field from `md` on; on phones an icon that opens the field
  // over the whole top bar.
  search: {
    display: { base: 'none', md: 'flex' },
    alignItems: 'center',
    gap: '1',
    w: { base: 'auto', md: '18rem' },
    '&[data-open]': {
      display: 'flex',
      position: { base: 'absolute', md: 'static' },
      insetInline: { base: '0', md: 'auto' },
      top: { base: '0', md: 'auto' },
      h: { base: '14', md: 'auto' },
      w: { base: 'full', md: '18rem' },
      px: { base: '2', md: '0' },
      bg: 'surface',
      zIndex: '1',
    },
  },
  searchToggle: { display: { base: 'inline-flex', md: 'none' } },
  searchClose: { display: { base: 'inline-flex', md: 'none' } },
} satisfies Record<string, SystemStyleObject>;
