import { defineSlotRecipe } from '@chakra-ui/react';

// The looks of DatePicker, registered in the kit's system as `sanDatePicker`:
// the box around the field (the popup is placed under its input) and the
// popup's or sheet's body: the calendar, then "Today" and "Clear", then (on
// phones) the full-width Choose button. The field, popup, sheet and calendar
// are the shared `sanPickerField` and `sanCalendar` recipes.
export const datePickerRecipe = defineSlotRecipe({
  className: 'san-date-picker',
  slots: ['root', 'body', 'choose'],
  base: {
    root: { position: 'relative', w: 'full', maxW: 'sm' },
    body: { display: 'flex', flexDirection: 'column', gap: '1', minW: '72' },
    choose: { w: 'full', h: '12' },
  },
});
