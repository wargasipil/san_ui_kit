import type { SystemStyleObject } from '@chakra-ui/react';

// The top bar of AppShell. Desktop: brand, search | bell, switches, account.
// Phone: bell (back arrow on child pages), the page title | search, the
// page's top-bar actions, "...". The brand is desktop only.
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
    alignItems: 'center',
    gap: '2.5',
    minW: '0',
    minH: { base: '11', md: 'auto' },
    px: { base: '1.5', md: '0' },
    color: 'ink',
    textDecoration: 'none',
    rounded: 'md',
    focusRing: 'outside',
    // Phones show the page title instead (TopTitle).
    display: { base: 'none', md: 'inline-flex' },
  },
  brandIcon: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    boxSize: '7',
    flexShrink: 0,
    '& > *': { maxW: '100%', maxH: '100%' },
  },
  brandName: { fontWeight: 'semibold', textStyle: 'md', truncate: true },
  // The page title on phones (the h1 there; PageHeader.Title is from md on).
  topTitle: {
    order: 2,
    display: { base: 'block', md: 'none' },
    flex: '0 1 auto',
    minW: '0',
    m: '0',
    px: '1',
    textStyle: 'md',
    fontWeight: 'semibold',
    color: 'ink',
    truncate: true,
  },
  back: { order: 0, display: { base: 'inline-flex', md: 'none' } },
  topBarSearch: { order: { base: 3, md: 1 }, display: 'flex', alignItems: 'center', minW: '0' },
  topBarSpacer: { order: 2, flex: '1' },
  topBarNotifications: {
    order: { base: 1, md: 3 },
    display: 'flex',
    alignItems: 'center',
    // A child page shows the back arrow and no bell on phones.
    '&[data-child]': { display: { base: 'none', md: 'flex' } },
  },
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
