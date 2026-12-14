import { defineSlotRecipe } from '@chakra-ui/react';

// The looks of MoneyInput, registered in the kit's system as
// `sanMoneyInput`: Chakra's input with the currency ("Rp") at its start in
// the muted colour, and tabular figures so the digits line up while typing.
export const moneyInputRecipe = defineSlotRecipe({
  className: 'san-money-input',
  slots: ['root', 'currency', 'input'],
  base: {
    root: { position: 'relative', display: 'flex', alignItems: 'center', w: 'full', minW: '0' },
    currency: {
      position: 'absolute',
      insetStart: '3',
      color: 'ink.muted',
      pointerEvents: 'none',
      zIndex: '1',
      fontVariantNumeric: 'tabular-nums',
    },
    input: { flex: '1', minW: '0', fontVariantNumeric: 'tabular-nums' },
  },
  variants: {
    size: {
      sm: { currency: { textStyle: 'xs' } },
      md: { currency: { textStyle: 'sm' } },
      lg: { currency: { textStyle: 'md' } },
    },
    currency: {
      shown: {},
      none: {},
    },
  },
  compoundVariants: [
    { size: 'sm', currency: 'shown', css: { input: { ps: '8' } } },
    { size: 'md', currency: 'shown', css: { input: { ps: '9' } } },
    { size: 'lg', currency: 'shown', css: { input: { ps: '10' } } },
  ],
  defaultVariants: { size: 'md', currency: 'shown' },
});
