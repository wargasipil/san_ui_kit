import { defineSlotRecipe } from '@chakra-ui/react';
import { pageStyles } from './styles/page';
import { phoneSlots, phoneVariant } from './styles/phone';

// The looks of FormPage, registered in the kit's system as `sanFormPage`.
// The slot styles live in styles/ by layout: the long page with its section
// list and save bar (page.ts) and the full-screen phone form with its top
// bar, chips and bottom bar (phone.ts); variant `layout` switches between them.
//
// CSS variables: --san-top-bar-height, which AppShell sets (0px outside it):
// the section list sticks under it; --san-form-bar-height, the phone's bottom
// bar (see styles/phone.ts).

const slots = { ...pageStyles, ...phoneSlots };

type Slot = keyof typeof slots;

export const formPageRecipe = defineSlotRecipe({
  className: 'san-form-page',
  slots: Object.keys(slots) as Slot[],
  base: slots,
  variants: {
    layout: {
      page: {},
      phone: phoneVariant,
    },
  },
  defaultVariants: { layout: 'page' },
});
