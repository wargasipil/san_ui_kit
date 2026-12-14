import type { SystemStyleObject } from '@chakra-ui/react';

// The unsaved bar: a dark bar (the inverted surface, readable in both
// modes) with the count of unsaved changes on the left, Discard (outline on
// the dark) and the solid Save on the right. From `md` on it ends the
// section's cards and sticks to the bottom of the screen while they scroll;
// on phones it is the page's bottom bar, fixed above the kit's bottom bar's
// place (0 px when the page hides it, as it should while the bar shows).
export const barStyles = {
  bar: {
    zIndex: 'sticky',
    display: 'flex',
    alignItems: 'center',
    gap: '3',
    bg: 'gray.900',
    color: 'white',
    colorScheme: 'dark',
    _dark: { bg: 'gray.800', borderWidth: '1px', borderColor: 'gray.700' },
    position: { base: 'fixed', md: 'sticky' },
    insetX: { base: '0', md: 'auto' },
    bottom: { base: 'var(--san-bottom-bar-height, 0px)', md: '4' },
    rounded: { base: '0', md: 'xl' },
    px: '4',
    pt: '3',
    pb: { base: 'calc(0.75rem + env(safe-area-inset-bottom, 0px))', md: '3' },
    boxShadow: { md: 'lg' },
  },
  // On phones the fixed bar would cover the end of the page: this keeps
  // that much room free under the last card.
  barSpacer: { display: { base: 'block', md: 'none' }, h: '16', flexShrink: 0 },
  barText: { flex: '1', minW: '0', textStyle: 'sm', fontWeight: 'medium', truncate: true },
  barLong: { display: { base: 'none', md: 'inline' } },
  barShort: { display: { base: 'inline', md: 'none' } },
  barActions: { display: 'flex', alignItems: 'center', gap: '2', flexShrink: 0 },
  barDiscard: {
    color: 'white',
    borderColor: 'gray.600',
    bg: 'transparent',
    _hover: { bg: 'gray.800' },
    _dark: { _hover: { bg: 'gray.700' } },
  },
  barSave: { colorPalette: 'brand' },
} satisfies Record<string, SystemStyleObject>;
