import type { SystemStyleObject } from '@chakra-ui/react';

// The looks of the paper copy (Statement.Print, the `sanStatementPrint`
// recipe): an A4 sheet with the letterhead, the statement, the signature
// block and the footer. On screen it is a preview with a shadow; printed
// (printStatement) it fills the page, and the page margins carry the page
// numbers and the Draft / Final mark.
export const printStyles = {
  sheet: {
    bg: 'surface',
    color: 'ink',
    w: 'full',
    maxW: '210mm',
    minH: { base: 'auto', md: '297mm' },
    mx: 'auto',
    p: { base: '5', md: '14mm' },
    display: 'flex',
    flexDirection: 'column',
    borderWidth: '1px',
    borderColor: 'border',
    shadow: 'md',
    textStyle: 'sm',
    // Inside the paper the statement drops its card and its sideways scroll.
    '& [data-statement-root]': { borderWidth: '0', px: '0', py: '0', rounded: 'none' },
    '& [data-statement-root] table': { minW: '0' },
    '& [data-statement-root] [data-statement-scroll]': { overflow: 'visible' },
    _print: { maxW: 'none', minH: '0', p: '0', borderWidth: '0', shadow: 'none' },
  },
  letterhead: { borderBottomWidth: '2px', borderColor: 'ink', pb: '3', mb: '6' },
  company: { textStyle: 'lg', fontWeight: 'bold', m: '0' },
  address: { color: 'ink.muted', textStyle: 'xs', mt: '0.5', whiteSpace: 'pre-line' },
  statement: { flex: '1' },
  signatures: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(10rem, 1fr))',
    gap: '8',
    mt: '10',
    breakInside: 'avoid',
  },
  signature: { textAlign: 'center', textStyle: 'sm' },
  signSpace: { h: '20mm', borderBottomWidth: '1px', borderColor: 'ink', mx: '4', mb: '1' },
  signName: { fontWeight: 'semibold' },
  footer: {
    display: 'flex',
    justifyContent: 'space-between',
    gap: '4',
    mt: '8',
    pt: '2',
    borderTopWidth: '1px',
    borderColor: 'border',
    color: 'ink.muted',
    textStyle: 'xs',
    // Printed pages get the footer from the page margins (print.ts).
    _print: { display: 'none' },
  },
} satisfies Record<string, SystemStyleObject>;
