import { defineSlotRecipe } from '@chakra-ui/react';

// The looks of DateRangePicker, registered in the kit's system as
// `sanDateRangePicker` (guidelines, section 6, "Dates and times", rule 5):
//   body, main          desktop: the quick choices on the left, two months and the footer
//   presets, preset     desktop: the quick choices as a list, the chosen one tinted
//   chips, chip         phone: the quick choices as chips above the month
//   footer, actions     desktop: the summary line, then Cancel and Apply
//   summary, summaryRange, summaryDays   "14 Nov – 13 Dec 2026 · 30 days"
//   apply               the phone's full-width Apply button
export const dateRangePickerRecipe = defineSlotRecipe({
  className: 'san-date-range-picker',
  slots: [
    'root',
    'body',
    'main',
    'presets',
    'preset',
    'chips',
    'chip',
    'footer',
    'actions',
    'summary',
    'summaryRange',
    'summaryDays',
    'apply',
  ],
  base: {
    root: { position: 'relative', w: 'full', maxW: 'sm' },
    body: { display: 'flex', alignItems: 'stretch', gap: '0', flexDirection: { base: 'column', md: 'row' } },
    main: { display: 'flex', flexDirection: 'column', gap: '2', ps: { base: '0', md: '3' } },
    presets: {
      display: 'flex',
      flexDirection: 'column',
      gap: '0.5',
      pe: '3',
      me: '0',
      borderEndWidth: '1px',
      borderColor: 'border',
      minW: '40',
    },
    preset: {
      justifyContent: 'flex-start',
      h: '9',
      px: '3',
      fontWeight: 'normal',
      color: 'ink',
      '&[aria-pressed=true]': { bg: 'brand.subtle', color: 'brand.fg', fontWeight: 'semibold' },
    },
    chips: { display: 'flex', flexWrap: 'wrap', gap: '2', pb: '2' },
    chip: {
      h: '11',
      px: '3.5',
      rounded: 'full',
      fontWeight: 'normal',
      '&[aria-pressed=true]': {
        bg: 'brand.subtle',
        borderColor: 'brand.solid',
        color: 'brand.fg',
        fontWeight: 'semibold',
      },
    },
    footer: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: '3',
      flexWrap: 'wrap',
      borderTopWidth: '1px',
      borderColor: 'border',
      pt: '2',
    },
    actions: { display: 'flex', gap: '2' },
    summary: { textStyle: 'sm', minH: '5', textAlign: { base: 'center', md: 'start' } },
    summaryRange: { fontWeight: 'semibold' },
    summaryDays: { color: 'ink.muted' },
    apply: { w: 'full', h: '12' },
  },
});
