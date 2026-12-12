import { defineSlotRecipe } from '@chakra-ui/react';

// The looks of GoogleSignIn, registered in the kit's system as
// `sanGoogleSignIn`: the "or" divider (muted word between two lines) and the
// 44 px slot Google draws its button into, centred. While the app checks
// the token the button is hidden (keeping its place) and a spinner stands
// in the middle. Google's button keeps Google's own colours and logo.
export const googleSignInRecipe = defineSlotRecipe({
  className: 'san-google-sign-in',
  slots: ['root', 'divider', 'line', 'slot', 'button', 'busy'],
  base: {
    root: { display: 'flex', flexDirection: 'column', gap: '4', w: 'full' },
    divider: { display: 'flex', alignItems: 'center', gap: '3', textStyle: 'xs', color: 'ink.muted' },
    line: { flex: '1', h: '1px', bg: 'border' },
    slot: { position: 'relative', w: 'full', minH: '11' },
    button: {
      display: 'flex',
      justifyContent: 'center',
      w: 'full',
      minH: '11',
      colorScheme: 'normal',
      '&[data-busy]': { visibility: 'hidden' },
    },
    busy: { position: 'absolute', inset: '0', display: 'flex', alignItems: 'center', justifyContent: 'center' },
  },
});
