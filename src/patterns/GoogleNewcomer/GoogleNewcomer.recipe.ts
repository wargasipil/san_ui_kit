import { defineSlotRecipe } from '@chakra-ui/react';

// The looks of GoogleNewcomer, registered in the kit's system as
// `sanGoogleNewcomer`: the locked Google account row (soft brand tint, the G
// in a white circle), the muted note under the button and the cancel link.
export const googleNewcomerRecipe = defineSlotRecipe({
  className: 'san-google-newcomer',
  slots: ['form', 'account', 'accountMark', 'accountEmail', 'accountNote', 'note', 'cancel'],
  base: {
    form: { w: 'full' },
    account: {
      display: 'flex',
      alignItems: 'center',
      gap: '3',
      px: '3.5',
      py: '3',
      rounded: 'l3',
      borderWidth: '1px',
      borderColor: 'brand.muted',
      bg: 'brand.subtle',
    },
    accountMark: {
      display: 'inline-flex',
      alignItems: 'center',
      justifyContent: 'center',
      boxSize: '9',
      rounded: 'full',
      bg: 'white',
      flexShrink: 0,
    },
    accountEmail: { fontWeight: 'semibold', color: 'ink', textStyle: 'sm', overflowWrap: 'anywhere' },
    accountNote: { textStyle: 'xs', color: 'ink.muted' },
    note: { textStyle: 'xs', color: 'ink.muted', textAlign: 'center' },
    cancel: { alignSelf: 'center', color: 'brand.fg', fontWeight: 'semibold', minH: '11', textStyle: 'sm' },
  },
});
