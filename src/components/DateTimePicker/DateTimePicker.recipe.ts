import { defineSlotRecipe } from '@chakra-ui/react';

// The looks of DateTimePicker, registered in the kit's system as
// `sanDateTimePicker` (guidelines, section 6, "Dates and times", rule 4):
//   body        desktop: the calendar with the hour and minute columns beside it;
//               phone: the calendar with the time row under it
//   side, sideLabel   the columns' box and its "Time" heading with the clock icon
//   timeRow, timeLabel, timeBox, colon   the phone's row: Time  [20] : [00]
//   choose      the phone's Choose button
export const dateTimePickerRecipe = defineSlotRecipe({
  className: 'san-date-time-picker',
  slots: ['root', 'body', 'side', 'sideLabel', 'timeRow', 'timeLabel', 'timeBox', 'colon', 'choose'],
  base: {
    root: { position: 'relative', w: 'full', maxW: 'sm' },
    body: { display: 'flex', gap: '4', alignItems: 'stretch', flexDirection: { base: 'column', md: 'row' } },
    side: { display: 'flex', flexDirection: 'column', gap: '1', minW: '44', '--column-height': '17rem' },
    sideLabel: {
      display: 'flex',
      alignItems: 'center',
      gap: '1.5',
      minH: '9',
      textStyle: 'sm',
      fontWeight: 'semibold',
      color: 'brand.fg',
      '& svg': { boxSize: '4' },
    },
    timeRow: {
      display: 'flex',
      alignItems: 'center',
      gap: '2',
      borderTopWidth: '1px',
      borderColor: 'border',
      pt: '3',
      mt: '1',
    },
    timeLabel: {
      display: 'flex',
      alignItems: 'center',
      gap: '1.5',
      flex: '1',
      fontWeight: 'medium',
      color: 'brand.fg',
      '& svg': { boxSize: '4.5' },
    },
    timeBox: {
      minW: '14',
      h: '12',
      textStyle: 'lg',
      fontWeight: 'semibold',
      fontVariantNumeric: 'tabular-nums',
      '&[aria-expanded=true]': { borderColor: 'brand.solid', color: 'brand.fg' },
    },
    colon: { fontWeight: 'bold', textStyle: 'lg' },
    choose: { w: 'full', h: '12' },
  },
});
