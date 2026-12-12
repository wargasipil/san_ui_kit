import { defineSlotRecipe } from '@chakra-ui/react';

// The looks of JobDialog, registered in the kit's system as `sanJobDialog`.
// The window is Chakra's Dialog; this recipe lays out the spinner and title,
// the "do not close this page" note, the bar and the line under it.
export const jobDialogRecipe = defineSlotRecipe({
  className: 'san-job-dialog',
  slots: ['body', 'header', 'spinner', 'title', 'note', 'progress', 'track', 'progressLine', 'footer'],
  base: {
    body: { pt: '6' },
    header: { display: 'flex', alignItems: 'center', gap: '3' },
    spinner: { color: 'brand.fg', flexShrink: 0 },
    title: { textStyle: 'md', fontWeight: 'semibold', color: 'ink' },
    note: { textStyle: 'xs', color: 'ink.muted', mt: '1' },
    progress: { display: 'flex', flexDirection: 'column', gap: '2', mt: '4' },
    track: { bg: 'brand.subtle' },
    progressLine: {
      display: 'flex',
      justifyContent: 'space-between',
      gap: '3',
      textStyle: 'xs',
      color: 'ink.muted',
      fontVariantNumeric: 'tabular-nums',
    },
    footer: { pt: '0' },
  },
});
