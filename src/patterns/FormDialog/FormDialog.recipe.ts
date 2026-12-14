import { defineSlotRecipe } from '@chakra-ui/react';

// The looks of FormDialog, registered in the kit's system as
// `sanFormDialog`. The window is Chakra's Dialog; this recipe lays out the
// form inside it: the header (desktop) or the top bar (phones), the fields,
// the footer with Cancel and Save (desktop) or the bottom bar with the
// summary line and at most two buttons (phones).
export const formDialogRecipe = defineSlotRecipe({
  className: 'san-form-dialog',
  slots: [
    'form',
    'header',
    'description',
    'body',
    'fields',
    'footer',
    'summary',
    'summaryLabel',
    'summaryValue',
    'bar',
    'barTitle',
    'barButton',
    'actions',
    'actionsRow',
  ],
  base: {
    form: { display: 'flex', flexDirection: 'column', flex: '1', minH: '0', overflow: 'hidden' },
    header: { display: 'flex', flexDirection: 'column', gap: '1', pe: '12' },
    description: { textStyle: 'sm', color: 'ink.muted' },
    body: { minH: '0' },
    // The fieldset that locks the fields while the form submits draws
    // nothing of its own; it stacks the fields with the kit's field spacing.
    fields: { display: 'flex', flexDirection: 'column', gap: '4', minW: '0', m: '0', p: '0', borderWidth: '0' },
    footer: { borderTopWidth: '1px', borderColor: 'border', pt: '4', mt: '2' },
    // The summary (a total): its label muted, its value semibold with even
    // digits. In the desktop footer it sits on the left, before the buttons.
    summary: { display: 'flex', alignItems: 'baseline', gap: '2', minW: '0', me: 'auto', textStyle: 'sm' },
    summaryLabel: { color: 'ink.muted', minW: '0', truncate: true },
    summaryValue: { color: 'ink', fontWeight: 'semibold', fontVariantNumeric: 'tabular-nums', whiteSpace: 'nowrap' },
    // The phone's top bar: the back arrow (it cancels), then the title.
    bar: {
      display: 'flex',
      alignItems: 'center',
      gap: '1',
      minH: '14',
      px: '1',
      borderBottomWidth: '1px',
      borderColor: 'border',
      bg: 'surface',
      flexShrink: 0,
    },
    barTitle: { flex: '1', minW: '0', pe: '3', textStyle: 'md', fontWeight: 'semibold', color: 'ink', truncate: true },
    // The back arrow keeps the 44 px touch target (guidelines section 8).
    barButton: { minH: '11', minW: '11', flexShrink: 0 },
    // The phone's bottom bar, under the scrolling fields: the summary line
    // over one row of buttons of equal width.
    actions: {
      display: 'flex',
      flexDirection: 'column',
      gap: '2',
      flexShrink: 0,
      px: '4',
      pt: '3',
      pb: 'calc(0.75rem + env(safe-area-inset-bottom, 0px))',
      bg: 'surface',
      borderTopWidth: '1px',
      borderColor: 'border',
    },
    actionsRow: { display: 'flex', gap: '3', '& > *': { flex: '1 1 0', minW: '0', minH: '11' } },
  },
  variants: {
    layout: {
      dialog: {},
      sheet: {
        body: { pt: '4' },
        summary: { w: 'full', me: '0', justifyContent: 'space-between' },
      },
    },
  },
  defaultVariants: { layout: 'dialog' },
});
