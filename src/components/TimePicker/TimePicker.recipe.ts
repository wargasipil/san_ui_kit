import { defineSlotRecipe } from '@chakra-ui/react';

// The looks of TimePicker, registered in the kit's system as `sanTimePicker`:
// the box around the field, the popup's or sheet's body (the hour and minute
// columns, from the shared `sanCalendar` recipe) and the phone's Choose button.
export const timePickerRecipe = defineSlotRecipe({
  className: 'san-time-picker',
  slots: ['root', 'body', 'choose'],
  base: {
    root: { position: 'relative', w: 'full', maxW: 'xs' },
    body: { display: 'flex', flexDirection: 'column', gap: '2', minW: '48' },
    choose: { w: 'full', h: '12' },
  },
});
