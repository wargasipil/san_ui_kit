import type { SystemStyleObject } from '@chakra-ui/react';

// The slots of DataTable.FilterSheet (phones), joined in DataTable.recipe.ts:
// the filter button next to the search box (44 px, a count badge on its
// corner) and the bottom sheet it opens (the kit's sheet look: handle, rounded
// top, safe area), with titled sections, 44 px option rows, the sort order
// segment, the action rows and the footer (Reset, Done).
export const sheetStyles = {
  filterButton: { position: 'relative', flexShrink: 0, boxSize: '11', minW: '11', color: 'ink' },
  sheet: {
    bg: 'surface',
    color: 'ink',
    roundedTop: 'l3',
    pb: 'calc(env(safe-area-inset-bottom, 0px) + 0.75rem)',
    maxH: '90dvh',
  },
  sheetHandle: { w: '10', h: '1', rounded: 'full', bg: 'border', mx: 'auto', mt: '2', flexShrink: '0' },
  sheetHeader: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '2', px: '4', pt: '1' },
  sheetTitle: { textStyle: 'md', fontWeight: 'semibold' },
  sheetClose: { minW: '11', h: '11', me: '-2', color: 'ink.muted', '& svg': { boxSize: '5' } },
  sheetBody: { display: 'flex', flexDirection: 'column', gap: '4', px: '4', py: '2', overflowY: 'auto' },
  // A section's title: small uppercase muted text, like the menu's group headings.
  sheetSection: { display: 'flex', flexDirection: 'column', gap: '2', minW: '0' },
  sheetSectionTitle: {
    textStyle: 'xs',
    fontWeight: 'semibold',
    color: 'ink.muted',
    textTransform: 'uppercase',
    letterSpacing: 'wide',
  },
  sheetOptions: { display: 'flex', flexDirection: 'column' },
  sheetOption: {
    display: 'flex',
    alignItems: 'center',
    gap: '3',
    w: 'full',
    minH: '11',
    px: '1',
    textStyle: 'sm',
    textAlign: 'start',
    color: 'ink',
    cursor: 'pointer',
    borderBottomWidth: '1px',
    borderColor: 'border',
    _last: { borderBottomWidth: '0' },
    _hover: { bg: 'bg.muted' },
    _focusVisible: { outline: '2px solid', outlineColor: 'brand.focusRing', outlineOffset: '-2px' },
    '&[aria-checked=true]': { color: 'brand.fg', fontWeight: 'semibold' },
    '& > svg': { boxSize: '4', flexShrink: 0 },
  },
  sheetOptionLabel: { flex: '1', minW: '0' },
  sheetOptionCheck: { boxSize: '4', flexShrink: 0, color: 'brand.fg', '&[data-off]': { visibility: 'hidden' } },
  // The sort order: two equal halves (Ascending | Descending), the chosen one in the brand's soft colour.
  sheetSegment: {
    display: 'flex',
    gap: '1',
    p: '1',
    rounded: 'md',
    bg: 'bg.muted',
    '& > [role=radio]': {
      flex: '1 1 0',
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '1.5',
      minH: '11',
      px: '2',
      rounded: 'sm',
      textStyle: 'sm',
      color: 'ink',
      cursor: 'pointer',
      _focusVisible: { outline: '2px solid', outlineColor: 'brand.focusRing', outlineOffset: '1px' },
      '& svg': { boxSize: '4' },
    },
    '& > [aria-checked=true]': { bg: 'surface', color: 'brand.fg', fontWeight: 'semibold', shadow: 'xs' },
  },
  sheetFooter: { display: 'flex', alignItems: 'center', gap: '2', px: '4', pt: '3', '& > :last-child': { flex: '1' } },
} satisfies Record<string, SystemStyleObject>;

export const sheetSlots = Object.keys(sheetStyles) as (keyof typeof sheetStyles)[];
