import { defineSlotRecipe } from '@chakra-ui/react';

// The looks of ResendCode, registered in the kit's system as
// `sanResendCode`: a small centred muted line with tabular countdown digits,
// and the resend button as a 44 px brand link.
export const resendCodeRecipe = defineSlotRecipe({
  className: 'san-resend-code',
  slots: ['root', 'wait', 'action'],
  base: {
    root: {
      display: 'flex',
      flexWrap: 'wrap',
      alignItems: 'center',
      justifyContent: 'center',
      columnGap: '1',
      minH: '11',
      textStyle: 'sm',
      color: 'ink.muted',
      textAlign: 'center',
    },
    wait: { fontVariantNumeric: 'tabular-nums' },
    action: { color: 'brand.fg', fontWeight: 'semibold', minH: '11', px: '1', textStyle: 'sm' },
  },
});
