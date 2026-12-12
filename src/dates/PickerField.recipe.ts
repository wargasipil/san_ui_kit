import { defineSlotRecipe } from '@chakra-ui/react';

// The looks of the parts every picker shares, registered in the kit's system
// as `sanPickerField`:
//   field, control, opener, input   the field: a 44 px input with the calendar
//                                   or clock button at its start
//   line, lineValue, lineIcon       the line under it: the typed result
//                                   ("Becomes Tue, 30 Jun 2026 · Enter to use") or an error
//   popup                           the desktop popup under the field
//   sheet, handle, sheetHeader,     the phone's bottom sheet with its title,
//   sheetTitle, close, sheetBody,   close button and the Choose / Apply button
//   sheetFooter
//   links, link                     "Today" and "Clear" under a calendar
export const pickerFieldRecipe = defineSlotRecipe({
  className: 'san-picker-field',
  slots: [
    'field',
    'control',
    'opener',
    'input',
    'line',
    'lineValue',
    'lineIcon',
    'popup',
    'sheet',
    'handle',
    'sheetHeader',
    'sheetTitle',
    'close',
    'sheetBody',
    'sheetFooter',
    'links',
    'link',
  ],
  base: {
    field: { display: 'flex', flexDirection: 'column', gap: '1.5', w: 'full', minW: '0' },
    control: { w: 'full' },
    opener: {
      h: '11',
      minW: '11',
      color: 'brand.fg',
      rounded: 'l2',
      _hover: { bg: 'brand.subtle' },
      _expanded: { bg: 'transparent' },
      '& svg': { boxSize: '5' },
    },
    input: {
      bg: 'surface',
      fontVariantNumeric: 'tabular-nums',
      '&[aria-invalid=true]': { borderColor: 'fg.error', focusRingColor: 'fg.error' },
    },
    line: {
      display: 'flex',
      alignItems: 'center',
      flexWrap: 'wrap',
      columnGap: '1.5',
      textStyle: 'xs',
      color: 'ink.muted',
      minH: '4',
      '&[data-kind=error]': { color: 'fg.error' },
    },
    lineValue: { color: 'brand.fg', fontWeight: 'semibold' },
    lineIcon: { display: 'inline-flex', flexShrink: '0', '& svg': { boxSize: '3.5' } },
    popup: {
      bg: 'surface',
      color: 'ink',
      borderWidth: '1px',
      borderColor: 'border',
      rounded: 'l3',
      boxShadow: 'lg',
      p: '3',
      // Chakra's popover is a fixed 20rem; a picker popup is as wide as its calendar and columns.
      '--popover-size': 'max-content',
      maxW: 'calc(100vw - 1rem)',
      outline: 'none',
      zIndex: 'popover',
    },
    sheet: {
      bg: 'surface',
      color: 'ink',
      roundedTop: 'l3',
      pb: 'calc(env(safe-area-inset-bottom) + 1rem)',
      maxH: '92dvh',
    },
    handle: { w: '10', h: '1', rounded: 'full', bg: 'border', mx: 'auto', mt: '2', flexShrink: '0' },
    sheetHeader: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '2', px: '4', pt: '2' },
    sheetTitle: { textStyle: 'lg', fontWeight: 'semibold' },
    close: { minW: '11', h: '11', color: 'ink.muted', '& svg': { boxSize: '5' } },
    sheetBody: { px: '4', py: '2', overflowY: 'auto' },
    sheetFooter: { px: '4', pt: '2', display: 'flex', flexDirection: 'column', gap: '2' },
    links: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '2', pt: '1' },
    link: {
      minH: '11',
      px: '2',
      fontWeight: 'medium',
      color: 'brand.fg',
      _hover: { bg: 'brand.subtle' },
      '&[data-tone=muted]': { color: 'ink.muted', _hover: { bg: 'bg.muted' } },
    },
  },
});
