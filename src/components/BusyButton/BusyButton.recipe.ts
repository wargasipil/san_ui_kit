import { defineRecipe } from '@chakra-ui/react';

// The looks of BusyButton, registered in the kit's system as `sanBusyButton`.
// The button is Chakra's Button (its size, variant and palette); this recipe
// shows the progress cursor while it is busy.
export const busyButtonRecipe = defineRecipe({
  className: 'san-busy-button',
  base: {
    '&[data-busy]': { cursor: 'progress' },
  },
});
