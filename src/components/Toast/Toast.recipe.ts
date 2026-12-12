import { defineSlotRecipe } from '@chakra-ui/react';

// The looks of the kit's toasts, registered in the kit's system as
// `sanToast`. Each toast is Chakra's Toast; this recipe sets the toaster's
// place, the toast width, the loading spinner's colour and the error toast's
// code line and "Try again" action.
//
// Place (guidelines section 6, "Loading", rule 7): bottom right on desktop;
// on phones the toaster sits above AppShell's bottom bar while it shows
// (4rem plus the safe area, the bar's height), else 1rem from the bottom.
export const toastRecipe = defineSlotRecipe({
  className: 'san-toast',
  slots: ['toaster', 'root', 'spinner', 'body', 'code', 'retry'],
  base: {
    toaster: {
      '--san-toast-bottom': '1rem',
      mdDown: {
        insetInline: '4',
        'body:has([data-san-bottom-bar]:not([data-hidden])) &': {
          '--san-toast-bottom': 'calc(4rem + env(safe-area-inset-bottom, 0px) + 0.75rem)',
        },
      },
    },
    root: { md: { width: 'sm' } },
    spinner: { color: 'brand.fg' },
    body: { display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: '1', flex: '1', maxWidth: '100%' },
    code: { textStyle: 'xs', fontVariantNumeric: 'tabular-nums' },
    retry: {
      mt: '1',
      px: '0',
      h: 'auto',
      minH: '0',
      bg: 'transparent',
      borderWidth: '0',
      fontWeight: 'semibold',
      textDecoration: 'underline',
      textUnderlineOffset: '3px',
      _hover: { bg: 'transparent', textDecorationThickness: '2px' },
    },
  },
});
