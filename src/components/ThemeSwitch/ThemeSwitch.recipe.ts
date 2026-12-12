import { defineSlotRecipe } from '@chakra-ui/react';

// The looks of ThemeSwitch, registered in the kit's system as
// `sanThemeSwitch`. The trigger is Chakra's ghost IconButton; this recipe
// adds the menu's width and the item icons.
export const themeSwitchRecipe = defineSlotRecipe({
  className: 'san-theme-switch',
  slots: ['trigger', 'content', 'itemIcon'],
  base: {
    trigger: {},
    content: { minW: '10rem' },
    itemIcon: { boxSize: '3.5', flexShrink: 0 },
  },
});
