import { defineSlotRecipe } from '@chakra-ui/react';

// The looks of FormDialog, registered in the kit's system as
// `sanFormDialog`. The window is Chakra's Dialog; this recipe lays out the
// form inside it: the header (desktop) or the top bar (phones), the fields
// and the footer with Cancel and Save.
export const formDialogRecipe = defineSlotRecipe({
  className: 'san-form-dialog',
  slots: ['form', 'header', 'description', 'body', 'fields', 'footer', 'bar', 'barTitle', 'barButton'],
  base: {
    form: { display: 'flex', flexDirection: 'column', flex: '1', minH: '0', overflow: 'hidden' },
    header: { display: 'flex', flexDirection: 'column', gap: '1', pe: '12' },
    description: { textStyle: 'sm', color: 'ink.muted' },
    body: { minH: '0' },
    // The fieldset that locks the fields while the form submits draws
    // nothing of its own; it stacks the fields with the kit's field spacing.
    fields: { display: 'flex', flexDirection: 'column', gap: '4', minW: '0', m: '0', p: '0', borderWidth: '0' },
    footer: { borderTopWidth: '1px', borderColor: 'border', pt: '4', mt: '2' },
    bar: {
      display: 'grid',
      gridTemplateColumns: '1fr auto 1fr',
      alignItems: 'center',
      gap: '2',
      minH: '14',
      px: '2',
      borderBottomWidth: '1px',
      borderColor: 'border',
      bg: 'bg',
      flexShrink: 0,
    },
    barTitle: {
      textStyle: 'md',
      fontWeight: 'semibold',
      color: 'ink',
      textAlign: 'center',
      truncate: true,
    },
    // The top bar's buttons keep the 44 px touch target (guidelines section 8).
    barButton: { minH: '11', minW: '11', px: '3', fontWeight: 'semibold' },
  },
  variants: {
    layout: {
      dialog: {},
      sheet: {
        body: { pt: '4' },
      },
    },
  },
  defaultVariants: { layout: 'dialog' },
});
