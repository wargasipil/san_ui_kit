import { defineSlotRecipe } from '@chakra-ui/react';

// The looks of LanguageSwitch, registered in the kit's system as
// `sanLanguageSwitch`. The trigger is Chakra's ghost IconButton, widened to
// show the language code next to the icon.
export const languageSwitchRecipe = defineSlotRecipe({
  className: 'san-language-switch',
  slots: ['trigger', 'content'],
  base: {
    trigger: { px: '2', w: 'auto', gap: '1', textStyle: 'xs', fontWeight: 'semibold' },
    content: { minW: '12rem' },
  },
});
