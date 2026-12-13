import type { SystemStyleObject } from '@chakra-ui/react';
import type { StatementStyleSlot } from './statement';

// The statement on phones (guidelines section 5, "Financial statements",
// rule 7): below the md breakpoint, on screen only, the table becomes one
// column with no sideways scroll and no fixed label column. Each row is the
// account on the left (it wraps when long) and the current amount on the
// right; with compare on, a small muted line under the amount names the
// previous period ("2025: 921.800.000"), then the change. Subtotals keep
// their line above, the final total its double underline, across the row.
// The heading shrinks to the company and the period line.
//
// Printing (a `screen` media query does not match paper) and the paper copy
// (Statement.Print marks its statement `data-static`) keep the table.

const onPhone = (styles: SystemStyleObject): SystemStyleObject => ({
  mdDown: { '[data-statement-root]:not([data-static]) &': styles },
});

export const phoneStyles: Partial<Record<StatementStyleSlot, SystemStyleObject>> = {
  heading: onPhone({ mb: '3' }),
  company: onPhone({ textStyle: 'sm' }),
  // The page's title already names the statement.
  title: onPhone({ srOnly: true }),
  scroll: onPhone({ overflowX: 'visible' }),
  table: onPhone({
    display: 'block',
    minW: '0',
    '& thead': { display: 'none' },
    '& tbody': { display: 'block' },
  }),
  row: onPhone({
    display: 'grid',
    gridTemplateColumns: 'minmax(0, 1fr) auto',
    columnGap: '3',
    alignItems: 'start',
    mx: '4',
    py: '1',
    '&[data-kind=subtotal], &[data-kind=total]': { borderTopWidth: '1px', borderColor: 'ink', mt: '1' },
    '&[data-kind=total]': { borderBottomWidth: '3px', borderBottomStyle: 'double' },
  }),
  labelCell: onPhone({
    position: 'static',
    bg: 'transparent',
    minW: '0',
    gridColumn: '1',
    gridRow: 'span 3',
    ps: 'calc(var(--san-statement-depth, 0) * 0.75rem)',
    pe: '0',
    py: '0.5',
    overflowWrap: 'anywhere',
  }),
  amountCell: onPhone({
    gridColumn: '2',
    minW: '0',
    px: '0',
    py: '0.5',
    // The subtotal and total lines run across the whole row instead.
    borderTopWidth: '0',
    borderBottomWidth: '0',
    '&[data-empty]': { display: 'none' },
    // The previous period: the small muted compare line.
    '&:nth-child(n+3)': { py: '0', textStyle: 'xs', color: 'ink.muted' },
  }),
  compareLabel: onPhone({ display: 'inline' }),
  changeCell: onPhone({ gridColumn: '2', minW: '0', px: '0', py: '0', '&[data-empty]': { display: 'none' } }),
};
