import { defineSlotRecipe } from '@chakra-ui/react';
import { barStyles } from './styles/bar';
import { cardStyles } from './styles/card';
import { navStyles } from './styles/nav';

// The looks of SettingsPage, registered in the kit's system as
// `sanSettingsPage`. The slot styles live in styles/ by area: the section
// menu and the phone's list (nav.ts), the cards and rows (card.ts) and the
// unsaved bar (bar.ts); this file joins them.
//
// CSS variables it reads: --san-top-bar-height (the menu sticks under it)
// and --san-bottom-bar-height (the phone's unsaved bar sits on it), both set
// by AppShell (0px outside it).

const slots = { ...navStyles, ...cardStyles, ...barStyles };

type Slot = keyof typeof slots;

export const settingsPageRecipe = defineSlotRecipe({
  className: 'san-settings-page',
  slots: Object.keys(slots) as Slot[],
  base: slots,
});
