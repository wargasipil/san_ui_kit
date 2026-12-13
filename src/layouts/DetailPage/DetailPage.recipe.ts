import { defineSlotRecipe } from '@chakra-ui/react';
import { bodyStyles } from './styles/body';
import { headerStyles } from './styles/header';
import { tabStyles } from './styles/tabs';

// The looks of DetailPage, registered in the kit's system as `sanDetailPage`.
// The slot styles live in styles/ by area (header, tabs, body); this file
// joins them.
//
// CSS variables: --san-detail-compact-height (the one-line header, 3.5rem)
// and --san-top-bar-height, which AppShell sets (0px outside it): the
// one-line header, the rail and the phone's chips stick right under it.

const slots = {
  root: { '--san-detail-compact-height': '3.5rem', minW: '0' },
  ...headerStyles,
  ...tabStyles,
  ...bodyStyles,
};

type Slot = keyof typeof slots;

export const detailPageRecipe = defineSlotRecipe({
  className: 'san-detail-page',
  slots: Object.keys(slots) as Slot[],
  base: slots,
});
